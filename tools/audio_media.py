"""CMU Flite synthesis and whole-file MPEG decoding for the local audio build."""

import ctypes as c
import hashlib
import io
from pathlib import Path
import subprocess
import tempfile
import wave
from sysconfig import get_config_var

import numpy as np

FLITE = None
VOICES = {}
FFMPEG = ['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-xerror', '-cpucount', '1', '-threads', '1', '-filter_threads', '1']


def engine_info():
    """Record the installed engine without depending on a package manager database."""
    libraries = {}
    multiarch = get_config_var('MULTIARCH') or ''
    for name in ('flite', 'flite_cmu_us_slt', 'flite_cmu_us_awb'):
        soname = f'lib{name}.so.1'
        roots = (Path('/lib') / multiarch, Path('/usr/lib') / multiarch, Path('/usr/local/lib'), Path('/usr/lib'))
        path = next((directory / soname for directory in roots if (directory / soname).is_file()), None)
        libraries[soname] = {'binary': path.resolve().name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()} if path else {'binary': soname}
    lame = c.CDLL('libmp3lame.so.0')
    lame.get_lame_version.restype = c.c_char_p
    version = subprocess.check_output(['ffmpeg', '-version'], text=True).splitlines()[0]
    return {'flite': libraries, 'ffmpeg': version.split()[2], 'libmp3lame': lame.get_lame_version().decode(),
            'numpy': np.__version__, 'voices': {'us': 'cmu_us_slt', 'gb': 'cmu_us_awb'}}


def init_voices():
    global FLITE
    FLITE = c.CDLL('libflite.so.1', mode=c.RTLD_GLOBAL)
    FLITE.flite_init()
    FLITE.flite_text_to_wave.argtypes = [c.c_char_p, c.c_void_p]
    FLITE.flite_text_to_wave.restype = c.c_void_p
    FLITE.cst_wave_save_riff.argtypes = [c.c_void_p, c.c_char_p]
    FLITE.cst_wave_save_riff.restype = c.c_int
    FLITE.delete_wave.argtypes = [c.c_void_p]
    FLITE.delete_wave.restype = None
    for name in ('slt', 'awb'):
        lib = c.CDLL(f'libflite_cmu_us_{name}.so.1')
        register = getattr(lib, f'register_cmu_us_{name}')
        register.argtypes = [c.c_char_p]
        register.restype = c.c_void_p
        handle = register(b'')
        if not handle:
            raise RuntimeError(f'Could not register Flite voice {name}')
        VOICES[name] = (lib, handle)


def render_clip(job):
    """Use the recovered trim and gain settings for a normal-speed, mono MP3."""
    voice, text, path = job
    with tempfile.TemporaryDirectory(dir=path.parent) as work:
        wave_path = Path(work) / 'speech.wav'
        speech = FLITE.flite_text_to_wave(text.encode(), VOICES[voice][1])
        if not speech:
            raise RuntimeError(f'Could not render {voice}: {text}')
        try:
            if FLITE.cst_wave_save_riff(speech, bytes(wave_path)) < 0:
                raise RuntimeError('Flite could not write its waveform')
        finally:
            FLITE.delete_wave(speech)
        with wave.open(str(wave_path), 'rb') as wav:
            rate = wav.getframerate()
            if wav.getsampwidth() != 2 or wav.getnchannels() != 1:
                raise ValueError(f'Unexpected Flite output for {voice}: {wav.getparams()}')
            signal = np.frombuffer(wav.readframes(wav.getnframes()), '<i2').astype(float)
        peaks = np.flatnonzero(abs(signal) > 25)
        if not len(peaks):
            raise RuntimeError(f'Empty synthesis: {voice}: {text}')
        signal = signal[max(0, peaks[0] - int(rate * 0.045)):peaks[-1] + int(rate * 0.115)]
        rms = np.sqrt(np.mean(signal ** 2))
        gain = min(1.8, 32767 * .88 / max(1, max(abs(signal))), 3400 / max(1, rms))
        with wave.open(str(wave_path), 'wb') as wav:
            wav.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
            wav.writeframes((signal * gain).astype('<i2').tobytes())
        encoded = Path(work) / 'speech.mp3'
        subprocess.run([*FFMPEG, '-y', '-i', str(wave_path), '-map_metadata', '-1', '-ac', '1', '-ar', '16000',
                        '-c:a', 'libmp3lame', '-b:a', '40k', '-id3v2_version', '0', str(encoded)],
                       check=True, timeout=30)
        encoded.replace(path)


def measure(path):
    """Decode the entire MP3 without resampling or changing its number of channels."""
    data = path.read_bytes()
    # The recovered cache and this build use MPEG-2 Layer III at the native 16 kHz.
    if not (data.startswith(b'\xff\xf3') or data.startswith(b'\xff\xf2')):
        raise ValueError(f'Invalid first MPEG-2 Layer III frame: {path}')
    decoded = subprocess.run([*FFMPEG, '-f', 'mp3', '-i', str(path), '-map', '0:a:0',
                              '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1'], check=True,
                             capture_output=True, timeout=30).stdout
    with wave.open(io.BytesIO(decoded), 'rb') as wav:
        rate, channels = wav.getframerate(), wav.getnchannels()
        if (rate, channels, wav.getsampwidth()) != (16000, 1, 2):
            raise ValueError(f'Unexpected format at {path}: {wav.getparams()}')
        pcm = wav.readframes(wav.getnframes())
    signal = np.frombuffer(pcm, '<i2').astype(np.float64)
    if not len(signal):
        raise ValueError(f'Decoded audio is empty at {path}')
    rms = float(np.sqrt(np.mean(signal * signal)))
    duration = len(signal) / rate
    if rms <= 250 or duration < .12:
        raise ValueError(f'Insufficient signal at {path}: {duration:.3f}s; PCM RMS {rms:.1f}')
    return {
        'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data),
        'pcmSha256': hashlib.sha256(pcm).hexdigest(), 'sampleRateHz': rate, 'channels': channels,
        'samples': len(signal), 'durationSeconds': round(duration, 5), 'rmsPcm16': round(rms, 2),
        'peakPcm16': int(max(abs(signal))),
    }
