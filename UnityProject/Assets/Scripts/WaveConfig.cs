using UnityEngine;

namespace SolarInvaders
{
    [CreateAssetMenu(fileName = "WaveConfig", menuName = "Solar Invaders/Wave Config")]
    public class WaveConfig : ScriptableObject
    {
        public int rows = 5;
        public int columns = 11;
        public float baseStepInterval = 0.62f;
        public float minStepInterval = 0.09f;
        public float enemyBulletSpeed = 4.6f;
        public float baseEnemyFireDelay = 1.35f;
        [Range(0f, 1f)] public float invaderPowerUpChance = 0.09f;
        [Range(0f, 1f)] public float ufoPowerUpChance = 0.85f;
        public float rapidFireDuration = 7f;
    }
}
