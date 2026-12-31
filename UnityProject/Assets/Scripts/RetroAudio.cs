using UnityEngine;

namespace SolarInvaders
{
    public class RetroAudio : MonoBehaviour
    {
        public static RetroAudio Instance { get; private set; }

        private AudioSource _source;
        private AudioClip _shootClip;
        private AudioClip _invaderHitClip;
        private AudioClip _playerHitClip;
        private AudioClip _ufoHitClip;
        private AudioClip _waveClearClip;
        private AudioClip _powerUpClip;
        private AudioClip[] _stepClips;

        public bool Muted { get; private set; }
        public float Volume { get; private set; } = 0.25f;

        private const int SampleRate = 22050;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            _source = gameObject.GetComponent<AudioSource>();
            if (_source == null) _source = gameObject.AddComponent<AudioSource>();
            _source.playOnAwake = false;
            _source.volume = Volume;

            _shootClip = MakeSweep("Shoot", 880f, 220f, 0.09f, true);
            _invaderHitClip = MakeNoise("InvaderHit", 0.08f, 0.9f);
            _playerHitClip = MakeNoise("PlayerHit", 0.35f, 1.0f);
            _ufoHitClip = MakeSweep("UfoHit", 520f, 1180f, 0.22f, true);
            _waveClearClip = MakeChime("WaveClear", new[] { 440f, 554.37f, 659.25f, 880f }, 0.08f);
            _powerUpClip = MakeChime("PowerUp", new[] { 523.25f, 659.25f, 1046.5f }, 0.06f);
            _stepClips = new[]
            {
                MakeTone("Step0", 140f, 0.045f),
                MakeTone("Step1", 125f, 0.045f),
                MakeTone("Step2", 110f, 0.045f),
                MakeTone("Step3", 98f, 0.045f)
            };
        }

        public void SetMuted(bool muted)
        {
            Muted = muted;
            if (_source != null) _source.mute = muted;
        }

        public void SetVolume(float vol)
        {
            Volume = Mathf.Clamp01(vol);
            if (_source != null) _source.volume = Volume;
        }

        public void PlayShoot() => Play(_shootClip, 0.55f);
        public void PlayInvaderHit() => Play(_invaderHitClip, 0.65f);
        public void PlayPlayerHit() => Play(_playerHitClip, 0.85f);
        public void PlayUfoHit() => Play(_ufoHitClip, 0.7f);
        public void PlayWaveClear() => Play(_waveClearClip, 0.75f);
        public void PlayPowerUp() => Play(_powerUpClip, 0.75f);
        public void PlayStep(int index)
        {
            if (_stepClips != null && _stepClips.Length > 0)
                Play(_stepClips[Mathf.Abs(index) % _stepClips.Length], 0.32f);
        }

        private void Play(AudioClip clip, float scale)
        {
            if (_source != null && clip != null)
                _source.PlayOneShot(clip, scale);
        }

        private static AudioClip MakeTone(string name, float freq, float duration)
        {
            int samples = Mathf.Max(1, Mathf.FloorToInt(SampleRate * duration));
            float[] data = new float[samples];
            for (int i = 0; i < samples; i++)
            {
                float t = (float)i / SampleRate;
                float env = 1f - (float)i / samples;
                data[i] = (Mathf.Sin(2f * Mathf.PI * freq * t) >= 0f ? 0.5f : -0.5f) * env;
            }
            var clip = AudioClip.Create(name, samples, 1, SampleRate, false);
            clip.SetData(data, 0);
            return clip;
        }

        private static AudioClip MakeSweep(string name, float startFreq, float endFreq, float duration, bool square)
        {
            int samples = Mathf.Max(1, Mathf.FloorToInt(SampleRate * duration));
            float[] data = new float[samples];
            float phase = 0f;
            for (int i = 0; i < samples; i++)
            {
                float u = (float)i / samples;
                float freq = Mathf.Lerp(startFreq, endFreq, u);
                phase += 2f * Mathf.PI * freq / SampleRate;
                float wave = square ? (Mathf.Sin(phase) >= 0f ? 0.55f : -0.55f) : Mathf.Sin(phase) * 0.6f;
                data[i] = wave * (1f - u);
            }
            var clip = AudioClip.Create(name, samples, 1, SampleRate, false);
            clip.SetData(data, 0);
            return clip;
        }

        private static AudioClip MakeNoise(string name, float duration, float gain)
        {
            int samples = Mathf.Max(1, Mathf.FloorToInt(SampleRate * duration));
            float[] data = new float[samples];
            var rng = new System.Random(name.GetHashCode());
            float held = 0f;
            for (int i = 0; i < samples; i++)
            {
                if (i % 4 == 0) held = (float)(rng.NextDouble() * 2.0 - 1.0);
                float env = 1f - (float)i / samples;
                data[i] = held * env * gain * 0.5f;
            }
            var clip = AudioClip.Create(name, samples, 1, SampleRate, false);
            clip.SetData(data, 0);
            return clip;
        }

        private static AudioClip MakeChime(string name, float[] notes, float noteDuration)
        {
            int perNote = Mathf.Max(1, Mathf.FloorToInt(SampleRate * noteDuration));
            float[] data = new float[perNote * notes.Length];
            for (int n = 0; n < notes.Length; n++)
            {
                float freq = notes[n];
                for (int i = 0; i < perNote; i++)
                {
                    float t = (float)i / SampleRate;
                    float env = 1f - (float)i / perNote;
                    data[n * perNote + i] = (Mathf.Sin(2f * Mathf.PI * freq * t) >= 0f ? 0.45f : -0.45f) * env;
                }
            }
            var clip = AudioClip.Create(name, data.Length, 1, SampleRate, false);
            clip.SetData(data, 0);
            return clip;
        }
    }
}
