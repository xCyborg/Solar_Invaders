using System.Collections.Generic;
using UnityEngine;

namespace SolarInvaders
{
    public class InvaderManager : MonoBehaviour
    {
        public WaveConfig waveConfig;
        public int rows = 5;
        public int columns = 11;
        public float spacingX = 1.05f;
        public float spacingY = 0.78f;
        public float startY = 3.25f;
        public float boundaryX = 6.7f;
        public float dropAmount = 0.36f;
        public float breachY = -3.05f;

        public Sprite squidA;
        public Sprite squidB;
        public Sprite crabA;
        public Sprite crabB;
        public Sprite beetleA;
        public Sprite beetleB;
        public Sprite explosionSprite;
        public Sprite enemyBulletSprite;

        private readonly List<Invader> _invaders = new List<Invader>();
        private int _aliveCount;
        private int _direction = 1;
        private float _stepTimer;
        private float _fireTimer;
        private bool _useFrameA = true;
        private int _stepIndex;

        public void SpawnWave(int wave)
        {
            ClearAll();
            transform.position = Vector3.zero;
            _direction = 1;
            _useFrameA = true;
            _stepIndex = 0;

            int activeRows = waveConfig != null ? waveConfig.rows : rows;
            int activeCols = waveConfig != null ? waveConfig.columns : columns;
            float width = (activeCols - 1) * spacingX;
            float baseOffsetX = -width * 0.5f;

            for (int r = 0; r < activeRows; r++)
            {
                Sprite a, b;
                int pts;
                if (r == 0) { a = squidA; b = squidB; pts = 30; }
                else if (r <= 2) { a = crabA; b = crabB; pts = 20; }
                else { a = beetleA; b = beetleB; pts = 10; }

                for (int c = 0; c < activeCols; c++)
                {
                    var go = new GameObject($"Invader_{r}_{c}");
                    go.transform.SetParent(transform, false);
                    go.transform.localPosition = new Vector3(baseOffsetX + c * spacingX, startY - r * spacingY, 0f);

                    var sr = go.AddComponent<SpriteRenderer>();
                    sr.sortingOrder = 2;
                    if (GameManager.Instance != null && GameManager.Instance.ActivePalette != null)
                        sr.color = GameManager.Instance.ActivePalette.spriteTint;

                    var col = go.AddComponent<BoxCollider2D>();
                    col.isTrigger = true;
                    col.size = new Vector2(0.72f, 0.5f);

                    var invader = go.AddComponent<Invader>();
                    invader.Init(this, a, b, explosionSprite, pts);
                    _invaders.Add(invader);
                }
            }

            _aliveCount = _invaders.Count;
            _stepTimer = GetStepInterval(wave);
            float baseDelay = waveConfig != null ? waveConfig.baseEnemyFireDelay : 1.35f;
            _fireTimer = Mathf.Max(0.45f, baseDelay - (wave - 1) * 0.09f);
        }

        public void ClearAll()
        {
            foreach (var inv in _invaders)
            {
                if (inv != null) Destroy(inv.gameObject);
            }
            _invaders.Clear();
            _aliveCount = 0;
        }

        private void Update()
        {
            if (GameManager.Instance == null || GameManager.Instance.State != GameState.Playing)
                return;
            if (_aliveCount <= 0) return;

            _stepTimer -= Time.deltaTime;
            if (_stepTimer <= 0f)
            {
                StepFormation();
                _stepTimer = GetStepInterval(GameManager.Instance.Wave);
            }

            _fireTimer -= Time.deltaTime;
            if (_fireTimer <= 0f)
            {
                FireRandomEnemyBullet();
                float diffMult = GameManager.Instance.DifficultyFireMultiplier;
                float waveFactor = Mathf.Max(0.45f, 1.25f - (GameManager.Instance.Wave - 1) * 0.08f);
                _fireTimer = Random.Range(0.55f, 1.2f) * waveFactor / diffMult;
            }
        }

        private float GetStepInterval(int wave)
        {
            float minStep = waveConfig != null ? waveConfig.minStepInterval : 0.09f;
            float baseStep = waveConfig != null ? waveConfig.baseStepInterval : 0.62f;
            float diffSpeed = GameManager.Instance != null ? GameManager.Instance.DifficultySpeedMultiplier : 1f;
            float total = Mathf.Max(1, _invaders.Count);
            float ratio = _aliveCount / total;
            float curve = Mathf.Lerp(minStep, baseStep, ratio);
            float waveMult = Mathf.Max(0.58f, 1f - (wave - 1) * 0.06f);
            return (curve * waveMult) / diffSpeed;
        }

        private void StepFormation()
        {
            bool hitEdge = false;
            float moveX = _direction * 0.34f;

            foreach (var inv in _invaders)
            {
                if (inv == null || !inv.gameObject.activeSelf) continue;
                if (Mathf.Abs(inv.transform.position.x + moveX) > boundaryX)
                {
                    hitEdge = true;
                    break;
                }
            }

            if (hitEdge)
            {
                _direction = -_direction;
                transform.position += Vector3.down * dropAmount;
            }
            else
            {
                transform.position += Vector3.right * moveX;
            }

            _useFrameA = !_useFrameA;
            foreach (var inv in _invaders)
            {
                if (inv == null || !inv.gameObject.activeSelf) continue;
                inv.SetFrame(_useFrameA);
                if (inv.transform.position.y <= breachY)
                {
                    GameManager.Instance.TriggerGameOver();
                    return;
                }
            }

            if (RetroAudio.Instance != null)
                RetroAudio.Instance.PlayStep(_stepIndex++);
        }

        private void FireRandomEnemyBullet()
        {
            var alive = new List<Invader>();
            foreach (var inv in _invaders)
            {
                if (inv != null && inv.gameObject.activeSelf)
                    alive.Add(inv);
            }
            if (alive.Count == 0) return;

            var shooter = alive[Random.Range(0, alive.Count)];
            var go = new GameObject("EnemyBullet");
            go.transform.position = shooter.transform.position + Vector3.down * 0.4f;

            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = enemyBulletSprite;
            sr.sortingOrder = 4;

            var rb = go.AddComponent<Rigidbody2D>();
            rb.gravityScale = 0f;
            rb.isKinematic = true;

            var col = go.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(0.2f, 0.42f);

            float baseSpeed = waveConfig != null ? waveConfig.enemyBulletSpeed : 4.6f;
            float diffSpeed = GameManager.Instance != null ? GameManager.Instance.DifficultySpeedMultiplier : 1f;
            var bullet = go.AddComponent<Bullet>();
            bullet.isPlayerBullet = false;
            bullet.speed = (baseSpeed + Mathf.Min(2.4f, (GameManager.Instance.Wave - 1) * 0.3f)) * diffSpeed;
            bullet.destroyY = 5.6f;
        }

        public void OnInvaderKilled(Invader inv)
        {
            _aliveCount = Mathf.Max(0, _aliveCount - 1);

            if (GameManager.Instance != null && _aliveCount > 0)
            {
                float chance = waveConfig != null ? waveConfig.invaderPowerUpChance : 0.09f;
                if (Random.value < chance)
                    GameManager.Instance.SpawnRandomPowerUp(inv.transform.position);
            }

            if (_aliveCount == 0 && GameManager.Instance != null)
            {
                GameManager.Instance.OnWaveCleared();
            }
        }
    }
}
