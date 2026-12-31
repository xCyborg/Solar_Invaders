using UnityEngine;

namespace SolarInvaders
{
    public class Bullet : MonoBehaviour
    {
        public float speed = 10f;
        public bool isPlayerBullet = true;
        public float destroyY = 6.2f;

        private void Update()
        {
            if (GameManager.Instance == null || GameManager.Instance.State != GameState.Playing)
                return;

            float dir = isPlayerBullet ? 1f : -1f;
            transform.position += Vector3.up * (dir * speed * Time.deltaTime);

            if (isPlayerBullet && transform.position.y > destroyY)
                Destroy(gameObject);
            else if (!isPlayerBullet && transform.position.y < -destroyY)
                Destroy(gameObject);
        }

        private void OnTriggerEnter2D(Collider2D other)
        {
            if (other.TryGetComponent<BunkerBlock>(out var bunker))
            {
                bunker.TakeDamage();
                Destroy(gameObject);
                return;
            }

            if (isPlayerBullet)
            {
                if (other.TryGetComponent<Invader>(out var invader))
                {
                    invader.Kill();
                    Destroy(gameObject);
                    return;
                }
                if (other.TryGetComponent<UfoSaucer>(out var ufo))
                {
                    ufo.Hit();
                    Destroy(gameObject);
                    return;
                }
                if (other.TryGetComponent<Bullet>(out var otherBullet) && !otherBullet.isPlayerBullet)
                {
                    Destroy(otherBullet.gameObject);
                    Destroy(gameObject);
                }
            }
            else
            {
                if (other.TryGetComponent<PlayerController>(out var player))
                {
                    player.TakeHit();
                    Destroy(gameObject);
                }
            }
        }
    }
}
