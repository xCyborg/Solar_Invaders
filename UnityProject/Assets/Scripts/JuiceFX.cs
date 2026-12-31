using UnityEngine;

namespace SolarInvaders
{
    public class JuiceFX : MonoBehaviour
    {
        public static JuiceFX Instance { get; private set; }

        private Camera _cam;
        private Vector3 _baseCamPos;
        private float _shakeTime;
        private float _shakeIntensity;
        private Sprite _pixelSprite;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            _cam = Camera.main;
            if (_cam != null) _baseCamPos = _cam.transform.position;

            var tex = new Texture2D(1, 1);
            tex.SetPixel(0, 0, Color.white);
            tex.filterMode = FilterMode.Point;
            tex.Apply();
            _pixelSprite = Sprite.Create(tex, new Rect(0, 0, 1, 1), new Vector2(0.5f, 0.5f), 1f);
        }

        private void Update()
        {
            if (_cam == null) return;
            if (_shakeTime > 0f)
            {
                _shakeTime -= Time.unscaledDeltaTime;
                Vector2 offset = Random.insideUnitCircle * _shakeIntensity;
                _cam.transform.position = _baseCamPos + new Vector3(offset.x, offset.y, 0f);
                if (_shakeTime <= 0f)
                    _cam.transform.position = _baseCamPos;
            }
        }

        public void Shake(float duration, float intensity)
        {
            _shakeTime = Mathf.Max(_shakeTime, duration);
            _shakeIntensity = Mathf.Max(_shakeIntensity, intensity);
        }

        public void Burst(Vector3 pos, Color color, int count = 8)
        {
            for (int i = 0; i < count; i++)
            {
                var p = new GameObject("PixelParticle");
                p.transform.position = pos;
                float size = Random.Range(0.06f, 0.13f);
                p.transform.localScale = new Vector3(size, size, 1f);

                var sr = p.AddComponent<SpriteRenderer>();
                sr.sprite = _pixelSprite;
                sr.color = color;
                sr.sortingOrder = 6;

                var mover = p.AddComponent<PixelParticleMover>();
                Vector2 vel = Random.insideUnitCircle.normalized * Random.Range(1.2f, 3.8f);
                mover.Init(vel, Random.Range(0.18f, 0.42f));
            }
        }

        public void Popup(Vector3 pos, string text, Color color)
        {
            var go = new GameObject("ScorePopup");
            go.transform.position = pos + Vector3.up * 0.18f;
            var tm = go.AddComponent<TextMesh>();
            tm.text = text;
            tm.characterSize = 0.1f;
            tm.fontSize = 36;
            tm.anchor = TextAnchor.MiddleCenter;
            tm.alignment = TextAlignment.Center;
            tm.color = color;
            tm.fontStyle = FontStyle.Bold;

            var mr = go.GetComponent<MeshRenderer>();
            if (mr != null) mr.sortingOrder = 10;

            var mover = go.AddComponent<FloatingPopupMover>();
            mover.Init(0.65f);
        }
    }

    public class PixelParticleMover : MonoBehaviour
    {
        private Vector2 _vel;
        private float _life;
        private float _maxLife;
        private SpriteRenderer _sr;

        public void Init(Vector2 velocity, float life)
        {
            _vel = velocity;
            _life = life;
            _maxLife = life;
            _sr = GetComponent<SpriteRenderer>();
        }

        private void Update()
        {
            _life -= Time.deltaTime;
            if (_life <= 0f)
            {
                Destroy(gameObject);
                return;
            }
            transform.position += new Vector3(_vel.x, _vel.y, 0f) * Time.deltaTime;
            _vel *= 0.94f;
            if (_sr != null)
            {
                Color c = _sr.color;
                c.a = _life / _maxLife;
                _sr.color = c;
            }
        }
    }

    public class FloatingPopupMover : MonoBehaviour
    {
        private float _life;
        private float _maxLife;
        private TextMesh _tm;

        public void Init(float life)
        {
            _life = life;
            _maxLife = life;
            _tm = GetComponent<TextMesh>();
        }

        private void Update()
        {
            _life -= Time.deltaTime;
            if (_life <= 0f)
            {
                Destroy(gameObject);
                return;
            }
            transform.position += Vector3.up * (0.9f * Time.deltaTime);
            if (_tm != null)
            {
                Color c = _tm.color;
                c.a = _life / _maxLife;
                _tm.color = c;
            }
        }
    }
}
