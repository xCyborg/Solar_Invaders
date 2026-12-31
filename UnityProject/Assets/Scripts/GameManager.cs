using UnityEngine;
using UnityEngine.UI;

namespace SolarInvaders
{
    public enum GameState
    {
        Title,
        Playing,
        Paused,
        WaveClear,
        GameOver
    }

    public enum Difficulty
    {
        Easy,
        Normal,
        Hard
    }

    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        public GameState State { get; private set; } = GameState.Title;
        public int Score { get; private set; }
        public int HighScore { get; private set; }
        public int Lives { get; private set; } = 3;
        public int Wave { get; private set; } = 1;
        public Difficulty CurrentDifficulty { get; private set; } = Difficulty.Normal;
        public bool ScanlinesEnabled { get; private set; } = true;
        public int PaletteIndex { get; private set; }

        public float DifficultySpeedMultiplier =>
            CurrentDifficulty == Difficulty.Easy ? 0.8f : CurrentDifficulty == Difficulty.Hard ? 1.25f : 1f;
        public float DifficultyFireMultiplier =>
            CurrentDifficulty == Difficulty.Easy ? 0.72f : CurrentDifficulty == Difficulty.Hard ? 1.32f : 1f;

        public PaletteConfig[] palettes;
        public WaveConfig waveConfig;
        public PaletteConfig ActivePalette =>
            palettes != null && palettes.Length > 0 ? palettes[Mathf.Abs(PaletteIndex) % palettes.Length] : null;

        public PlayerController player;
        public InvaderManager invaderManager;
        public UfoSaucer ufoSaucer;
        public Transform bunkersRoot;
        public SpriteRenderer horizonLine;
        public Image scanlineOverlay;

        public Sprite rapidPowerUpSprite;
        public Sprite shieldPowerUpSprite;
        public Sprite lifePowerUpSprite;

        public Text scoreText;
        public Text highScoreText;
        public Text waveText;
        public Text livesText;
        public GameObject overlayPanel;
        public Text overlayTitle;
        public Text overlaySubtitle;
        public GameObject settingsPanel;
        public Text settingsSummaryText;

        private const string HighScoreKey = "SolarInvaders_HighScore";
        private const string PaletteKey = "SolarInvaders_Palette";
        private const string DifficultyKey = "SolarInvaders_Difficulty";
        private const string ScanlinesKey = "SolarInvaders_Scanlines";
        private const string MutedKey = "SolarInvaders_Muted";

        private float _waveTransitionTimer;
        private bool _settingsOpen;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            HighScore = PlayerPrefs.GetInt(HighScoreKey, 0);
            PaletteIndex = PlayerPrefs.GetInt(PaletteKey, 0);
            CurrentDifficulty = (Difficulty)Mathf.Clamp(PlayerPrefs.GetInt(DifficultyKey, 1), 0, 2);
            ScanlinesEnabled = PlayerPrefs.GetInt(ScanlinesKey, 1) == 1;
        }

        private void Start()
        {
            bool muted = PlayerPrefs.GetInt(MutedKey, 0) == 1;
            RetroAudio.Instance?.SetMuted(muted);
            ApplyPaletteAndVisuals();
            EnterState(GameState.Title);
            RefreshHud();
            RefreshSettingsLabel();
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.C)) ToggleScanlines();
            if (Input.GetKeyDown(KeyCode.Tab)) CyclePalette();
            if (Input.GetKeyDown(KeyCode.M)) ToggleMute();

            if (State == GameState.Title || State == GameState.GameOver)
            {
                if (Input.GetKeyDown(KeyCode.Space) || Input.GetKeyDown(KeyCode.Return))
                    StartNewGame();
            }
            else if (State == GameState.Playing)
            {
                if (Input.GetKeyDown(KeyCode.Escape) || Input.GetKeyDown(KeyCode.P))
                {
                    _settingsOpen = true;
                    EnterState(GameState.Paused);
                }
            }
            else if (State == GameState.Paused)
            {
                if (Input.GetKeyDown(KeyCode.Escape) || Input.GetKeyDown(KeyCode.P))
                {
                    _settingsOpen = false;
                    EnterState(GameState.Playing);
                }
                else if (Input.GetKeyDown(KeyCode.V))
                {
                    CycleDifficulty();
                }
            }
            else if (State == GameState.WaveClear)
            {
                _waveTransitionTimer -= Time.deltaTime;
                if (_waveTransitionTimer <= 0f)
                {
                    Wave++;
                    ClearProjectiles();
                    if (invaderManager != null) invaderManager.SpawnWave(Wave);
                    EnterState(GameState.Playing);
                    RefreshHud();
                }
            }
        }

        public void StartNewGame()
        {
            Score = 0;
            Lives = 3;
            Wave = 1;
            _settingsOpen = false;
            ClearProjectiles();
            RepairBunkers();

            if (player != null) player.ResetPlayer();
            if (ufoSaucer != null) ufoSaucer.ResetSaucer();
            if (invaderManager != null) invaderManager.SpawnWave(Wave);

            EnterState(GameState.Playing);
            RefreshHud();
        }

        public void RepairBunkers()
        {
            if (bunkersRoot == null) return;
            foreach (var block in bunkersRoot.GetComponentsInChildren<BunkerBlock>(true))
                block.ResetBlock();
        }

        public void AddScore(int pts)
        {
            Score += pts;
            if (Score > HighScore)
            {
                HighScore = Score;
                PlayerPrefs.SetInt(HighScoreKey, HighScore);
            }
            RefreshHud();
        }

        public void SpawnRandomPowerUp(Vector3 pos)
        {
            float roll = Random.value;
            PowerUpType type = roll < 0.5f
                ? PowerUpType.RapidFire
                : roll < 0.85f
                    ? PowerUpType.ShieldRepair
                    : PowerUpType.ExtraLife;

            Sprite sprite = type == PowerUpType.RapidFire
                ? rapidPowerUpSprite
                : type == PowerUpType.ShieldRepair
                    ? shieldPowerUpSprite
                    : lifePowerUpSprite;

            var go = new GameObject($"PowerUp_{type}");
            go.transform.position = pos;
            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = sprite;
            sr.sortingOrder = 5;

            var col = go.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(0.46f, 0.46f);

            var pu = go.AddComponent<PowerUp>();
            pu.type = type;
        }

        public void ApplyPowerUp(PowerUpType type, Vector3 pos, PlayerController targetPlayer)
        {
            RetroAudio.Instance?.PlayPowerUp();
            Color accent = ActivePalette != null ? ActivePalette.accentColor : new Color(0.961f, 0.718f, 0.286f);
            float rapidDuration = waveConfig != null ? waveConfig.rapidFireDuration : 7f;

            switch (type)
            {
                case PowerUpType.RapidFire:
                    targetPlayer.ActivateRapidFire(rapidDuration);
                    JuiceFX.Instance?.Popup(pos, "RAPID FIRE", accent);
                    break;
                case PowerUpType.ShieldRepair:
                    RepairBunkers();
                    JuiceFX.Instance?.Popup(pos, "SHIELDS REPAIRED", accent);
                    break;
                case PowerUpType.ExtraLife:
                    Lives = Mathf.Min(5, Lives + 1);
                    RefreshHud();
                    JuiceFX.Instance?.Popup(pos, "EXTRA LIFE", accent);
                    break;
            }
            JuiceFX.Instance?.Burst(pos, accent, 10);
        }

        public void OnPlayerHit()
        {
            Lives--;
            RefreshHud();
            if (Lives <= 0)
                TriggerGameOver();
        }

        public void OnWaveCleared()
        {
            RetroAudio.Instance?.PlayWaveClear();
            _waveTransitionTimer = 1.8f;
            EnterState(GameState.WaveClear);
        }

        public void TriggerGameOver()
        {
            ClearProjectiles();
            EnterState(GameState.GameOver);
        }

        public void ToggleScanlines()
        {
            ScanlinesEnabled = !ScanlinesEnabled;
            PlayerPrefs.SetInt(ScanlinesKey, ScanlinesEnabled ? 1 : 0);
            ApplyPaletteAndVisuals();
            RefreshSettingsLabel();
        }

        public void CyclePalette()
        {
            if (palettes == null || palettes.Length == 0) return;
            PaletteIndex = (PaletteIndex + 1) % palettes.Length;
            PlayerPrefs.SetInt(PaletteKey, PaletteIndex);
            ApplyPaletteAndVisuals();
            RefreshSettingsLabel();
        }

        public void CycleDifficulty()
        {
            CurrentDifficulty = (Difficulty)(((int)CurrentDifficulty + 1) % 3);
            PlayerPrefs.SetInt(DifficultyKey, (int)CurrentDifficulty);
            RefreshSettingsLabel();
        }

        public void ToggleMute()
        {
            if (RetroAudio.Instance == null) return;
            bool next = !RetroAudio.Instance.Muted;
            RetroAudio.Instance.SetMuted(next);
            PlayerPrefs.SetInt(MutedKey, next ? 1 : 0);
            RefreshSettingsLabel();
        }

        private void ApplyPaletteAndVisuals()
        {
            var pal = ActivePalette;
            if (pal != null)
            {
                if (Camera.main != null) Camera.main.backgroundColor = pal.skyColor;
                if (horizonLine != null) horizonLine.color = pal.horizonColor;
                if (scoreText != null) scoreText.color = pal.creamColor;
                if (livesText != null) livesText.color = pal.creamColor;
                if (highScoreText != null) highScoreText.color = pal.accentColor;
                if (waveText != null) waveText.color = pal.primaryColor;
                if (overlayTitle != null) overlayTitle.color = pal.accentColor;
                if (overlaySubtitle != null) overlaySubtitle.color = pal.creamColor;

                foreach (var sr in FindObjectsOfType<SpriteRenderer>())
                {
                    if (sr != horizonLine)
                        sr.color = pal.spriteTint;
                }
            }

            if (scanlineOverlay != null)
            {
                scanlineOverlay.gameObject.SetActive(ScanlinesEnabled);
                if (pal != null) scanlineOverlay.color = pal.scanlineColor;
            }
        }

        private void ClearProjectiles()
        {
            foreach (var b in FindObjectsOfType<Bullet>()) Destroy(b.gameObject);
            foreach (var p in FindObjectsOfType<PowerUp>()) Destroy(p.gameObject);
        }

        private void EnterState(GameState next)
        {
            State = next;
            if (settingsPanel != null) settingsPanel.SetActive(_settingsOpen && next == GameState.Paused);
            if (overlayPanel == null) return;

            switch (next)
            {
                case GameState.Title:
                    overlayPanel.SetActive(true);
                    overlayTitle.text = "SOLAR INVADERS";
                    overlaySubtitle.text = "Press Space or Enter to Start\nA/D or Arrows · Space to Fire · Tab Palette · C Scanlines";
                    break;
                case GameState.Playing:
                    overlayPanel.SetActive(false);
                    break;
                case GameState.Paused:
                    overlayPanel.SetActive(true);
                    overlayTitle.text = "PAUSED";
                    overlaySubtitle.text = "Esc/P Resume · V Difficulty · Tab Palette · C Scanlines · M Audio";
                    break;
                case GameState.WaveClear:
                    overlayPanel.SetActive(true);
                    overlayTitle.text = $"WAVE {Wave} CLEARED";
                    overlaySubtitle.text = "Next formation incoming...";
                    break;
                case GameState.GameOver:
                    overlayPanel.SetActive(true);
                    overlayTitle.text = "GAME OVER";
                    overlaySubtitle.text = $"Final Score: {Score}\nPress Space or Enter to Play Again";
                    break;
            }
        }

        private void RefreshHud()
        {
            if (scoreText != null) scoreText.text = $"SCORE {Score:D5}";
            if (highScoreText != null) highScoreText.text = $"HIGH {HighScore:D5}";
            if (waveText != null) waveText.text = $"WAVE {Wave}";
            if (livesText != null) livesText.text = $"LIVES {Lives}";
        }

        private void RefreshSettingsLabel()
        {
            if (settingsSummaryText == null) return;
            string palName = ActivePalette != null ? ActivePalette.paletteName : "Sunset";
            string audioState = RetroAudio.Instance != null && RetroAudio.Instance.Muted ? "Muted" : "On";
            settingsSummaryText.text =
                $"Difficulty: {CurrentDifficulty}  ·  Palette: {palName}  ·  Scanlines: {(ScanlinesEnabled ? "On" : "Off")}  ·  Audio: {audioState}";
        }
    }
}
