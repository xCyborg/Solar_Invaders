using UnityEngine;

namespace SolarInvaders
{
    public enum PowerUpType
    {
        RapidFire,
        ShieldRepair,
        ExtraLife
    }

    public class PowerUp : MonoBehaviour
    {
        public PowerUpType type;
        public float fallSpeed = 2.6f;
        public float destroyY = -5.4f;

        private void Update()
        {
            if (GameManager.Instance == null || GameManager.Instance.State != GameState.Playing)
                return;

            transform.position += Vector3.down * (fallSpeed * Time.deltaTime);
            if (transform.position.y < destroyY)
                Destroy(gameObject);
        }

        private void OnTriggerEnter2D(Collider2D other)
        {
            if (!other.TryGetComponent<PlayerController>(out var player))
                return;

            GameManager.Instance?.ApplyPowerUp(type, transform.position, player);
            Destroy(gameObject);
        }
    }
}
