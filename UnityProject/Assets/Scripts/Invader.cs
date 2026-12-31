using UnityEngine;

namespace SolarInvaders
{
    public class Invader : MonoBehaviour
    {
        public Sprite frameA;
        public Sprite frameB;
        public int points = 10;
        public Sprite explosionSprite;

        private SpriteRenderer _renderer;
        private InvaderManager _manager;

        private void Awake()
        {
            _renderer = GetComponent<SpriteRenderer>();
        }

        public void Init(InvaderManager manager, Sprite spriteA, Sprite spriteB, Sprite explosion, int pointValue)
        {
            _manager = manager;
            frameA = spriteA;
            frameB = spriteB;
            explosionSprite = explosion;
            points = pointValue;
            if (_renderer == null) _renderer = GetComponent<SpriteRenderer>();
            if (_renderer != null) _renderer.sprite = frameA;
        }

        public void SetFrame(bool useFrameA)
        {
            if (_renderer != null)
                _renderer.sprite = useFrameA ? frameA : frameB;
        }

        public void Kill()
        {
            if (GameManager.Instance != null)
                GameManager.Instance.AddScore(points);

            if (RetroAudio.Instance != null)
                RetroAudio.Instance.PlayInvaderHit();

            Color accent = GameManager.Instance?.ActivePalette != null
                ? GameManager.Instance.ActivePalette.accentColor
                : new Color(0.961f, 0.718f, 0.286f);
            Color burst = GameManager.Instance?.ActivePalette != null
                ? GameManager.Instance.ActivePalette.primaryColor
                : new Color(0.933f, 0.478f, 0.212f);

            JuiceFX.Instance?.Shake(0.08f, 0.06f);
            JuiceFX.Instance?.Burst(transform.position, burst, 7);
            JuiceFX.Instance?.Popup(transform.position, $"+{points}", accent);

            if (explosionSprite != null)
            {
                var fx = new GameObject("Explosion");
                fx.transform.position = transform.position;
                var sr = fx.AddComponent<SpriteRenderer>();
                sr.sprite = explosionSprite;
                sr.sortingOrder = 5;
                Destroy(fx, 0.16f);
            }

            if (_manager != null)
                _manager.OnInvaderKilled(this);

            gameObject.SetActive(false);
        }
    }
}
