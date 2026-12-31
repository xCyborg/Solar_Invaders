using UnityEngine;

namespace SolarInvaders
{
    public class PlayerController : MonoBehaviour
    {
        public float moveSpeed = 6.5f;
        public float boundaryX = 6.9f;
        public float fireCooldown = 0.28f;
        public Sprite bulletSprite;
        public Sprite explosionSprite;

        public float RapidFireRemaining => _rapidFireTimer;

        private float _cooldownTimer;
        private float _invulnTimer;
        private float _rapidFireTimer;
        private int _touchMoveDir;
        private bool _touchFireHeld;
        private Vector3 _startPos;
        private SpriteRenderer _renderer;

        private void Awake()
        {
            _startPos = transform.position;
            _renderer = GetComponent<SpriteRenderer>();
        }

        public void ResetPlayer()
        {
            transform.position = _startPos;
            _cooldownTimer = 0f;
            _invulnTimer = 0f;
            _rapidFireTimer = 0f;
            _touchMoveDir = 0;
            _touchFireHeld = false;
            if (_renderer != null) _renderer.enabled = true;
        }

        public void ActivateRapidFire(float duration)
        {
            _rapidFireTimer = Mathf.Max(_rapidFireTimer, duration);
        }

        public void SetTouchMove(int dir) => _touchMoveDir = Mathf.Clamp(dir, -1, 1);
        public void SetTouchFire(bool held) => _touchFireHeld = held;

        private void Update()
        {
            if (GameManager.Instance == null || GameManager.Instance.State != GameState.Playing)
                return;

            float input = _touchMoveDir != 0 ? _touchMoveDir : Input.GetAxisRaw("Horizontal");
            float nextX = Mathf.Clamp(transform.position.x + input * moveSpeed * Time.deltaTime, -boundaryX, boundaryX);
            transform.position = new Vector3(nextX, transform.position.y, 0f);

            if (_cooldownTimer > 0f) _cooldownTimer -= Time.deltaTime;
            if (_rapidFireTimer > 0f) _rapidFireTimer -= Time.deltaTime;

            bool wantsFire = _touchFireHeld || Input.GetKey(KeyCode.Space) || Input.GetKey(KeyCode.UpArrow) || Input.GetMouseButton(0);
            if (wantsFire && _cooldownTimer <= 0f)
            {
                Fire();
                _cooldownTimer = _rapidFireTimer > 0f ? fireCooldown * 0.42f : fireCooldown;
            }

            if (_invulnTimer > 0f)
            {
                _invulnTimer -= Time.deltaTime;
                if (_renderer != null)
                    _renderer.enabled = Mathf.FloorToInt(_invulnTimer * 14f) % 2 == 0;
                if (_invulnTimer <= 0f && _renderer != null)
                    _renderer.enabled = true;
            }
        }

        private void Fire()
        {
            var go = new GameObject("PlayerBullet");
            go.transform.position = transform.position + Vector3.up * 0.55f;

            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = bulletSprite;
            sr.sortingOrder = 4;
            if (GameManager.Instance != null && GameManager.Instance.ActivePalette != null)
                sr.color = GameManager.Instance.ActivePalette.spriteTint;

            var rb = go.AddComponent<Rigidbody2D>();
            rb.gravityScale = 0f;
            rb.isKinematic = true;

            var col = go.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(0.18f, 0.45f);

            var bullet = go.AddComponent<Bullet>();
            bullet.isPlayerBullet = true;
            bullet.speed = 11.5f;
            bullet.destroyY = 5.6f;

            if (RetroAudio.Instance != null)
                RetroAudio.Instance.PlayShoot();
        }

        public void TakeHit()
        {
            if (_invulnTimer > 0f) return;

            if (RetroAudio.Instance != null)
                RetroAudio.Instance.PlayPlayerHit();

            Color burstColor = GameManager.Instance?.ActivePalette != null
                ? GameManager.Instance.ActivePalette.primaryColor
                : new Color(0.98f, 0.55f, 0.25f);

            JuiceFX.Instance?.Shake(0.26f, 0.22f);
            JuiceFX.Instance?.Burst(transform.position, burstColor, 14);

            if (explosionSprite != null)
            {
                var fx = new GameObject("PlayerExplosion");
                fx.transform.position = transform.position;
                var sr = fx.AddComponent<SpriteRenderer>();
                sr.sprite = explosionSprite;
                sr.color = burstColor;
                sr.sortingOrder = 6;
                Destroy(fx, 0.3f);
            }

            if (GameManager.Instance != null)
                GameManager.Instance.OnPlayerHit();

            _invulnTimer = 1.6f;
        }
    }
}
