using UnityEngine;

namespace SolarInvaders
{
    public class UfoSaucer : MonoBehaviour
    {
        public float speed = 4.2f;
        public float minX = -8.6f;
        public float maxX = 8.6f;
        public Sprite explosionSprite;

        private bool _active;
        private int _dir = 1;
        private float _spawnTimer = 11f;
        private SpriteRenderer _renderer;
        private Collider2D _col;

        private void Awake()
        {
            _renderer = GetComponent<SpriteRenderer>();
            _col = GetComponent<Collider2D>();
            SetVisible(false);
        }

        private void Update()
        {
            if (GameManager.Instance == null || GameManager.Instance.State != GameState.Playing)
                return;

            if (!_active)
            {
                _spawnTimer -= Time.deltaTime;
                if (_spawnTimer <= 0f)
                {
                    _dir = Random.value > 0.5f ? 1 : -1;
                    transform.position = new Vector3(_dir > 0 ? minX : maxX, 4.15f, 0f);
                    _active = true;
                    SetVisible(true);
                }
                return;
            }

            transform.position += Vector3.right * (_dir * speed * Time.deltaTime);
            if ((_dir > 0 && transform.position.x > maxX) || (_dir < 0 && transform.position.x < minX))
            {
                Despawn();
            }
        }

        public void Hit()
        {
            if (!_active) return;

            int[] rewards = { 100, 150, 200, 300 };
            int reward = rewards[Random.Range(0, rewards.Length)];
            if (GameManager.Instance != null)
            {
                GameManager.Instance.AddScore(reward);
                float chance = GameManager.Instance.waveConfig != null
                    ? GameManager.Instance.waveConfig.ufoPowerUpChance
                    : 0.85f;
                if (Random.value < chance)
                    GameManager.Instance.SpawnRandomPowerUp(transform.position);
            }

            if (RetroAudio.Instance != null)
                RetroAudio.Instance.PlayUfoHit();

            Color accent = GameManager.Instance?.ActivePalette != null
                ? GameManager.Instance.ActivePalette.accentColor
                : new Color(0.98f, 0.72f, 0.29f);

            JuiceFX.Instance?.Shake(0.18f, 0.14f);
            JuiceFX.Instance?.Burst(transform.position, accent, 12);
            JuiceFX.Instance?.Popup(transform.position, $"+{reward}", accent);

            if (explosionSprite != null)
            {
                var fx = new GameObject("UfoExplosion");
                fx.transform.position = transform.position;
                var sr = fx.AddComponent<SpriteRenderer>();
                sr.sprite = explosionSprite;
                sr.color = accent;
                sr.sortingOrder = 5;
                Destroy(fx, 0.22f);
            }

            Despawn();
        }

        public void ResetSaucer()
        {
            Despawn();
        }

        private void Despawn()
        {
            _active = false;
            _spawnTimer = Random.Range(12f, 20f);
            SetVisible(false);
        }

        private void SetVisible(bool visible)
        {
            if (_renderer != null) _renderer.enabled = visible;
            if (_col != null) _col.enabled = visible;
        }
    }
}
