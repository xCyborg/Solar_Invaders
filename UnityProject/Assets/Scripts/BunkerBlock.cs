using UnityEngine;

namespace SolarInvaders
{
    public class BunkerBlock : MonoBehaviour
    {
        public int maxHealth = 3;
        private int _health;
        private SpriteRenderer _renderer;
        private Color _baseColor;

        private void Awake()
        {
            _health = maxHealth;
            _renderer = GetComponent<SpriteRenderer>();
            if (_renderer != null) _baseColor = _renderer.color;
        }

        public void ResetBlock()
        {
            _health = maxHealth;
            gameObject.SetActive(true);
            if (_renderer != null) _renderer.color = _baseColor;
        }

        public void TakeDamage()
        {
            _health--;
            if (_health <= 0)
            {
                gameObject.SetActive(false);
                return;
            }
            if (_renderer != null)
            {
                float factor = Mathf.Lerp(0.45f, 1f, (float)_health / maxHealth);
                _renderer.color = new Color(_baseColor.r * factor, _baseColor.g * factor, _baseColor.b * factor, 1f);
            }
        }
    }
}
