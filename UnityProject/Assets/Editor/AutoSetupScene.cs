using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.UI;

namespace SolarInvaders.EditorTools
{
    public static class AutoSetupScene
    {
        private const string ScenePath = "Assets/Scenes/MainGame.unity";
        private const string ConfigDir = "Assets/Configs";

        [MenuItem("Solar Invaders/Build Playable Scene")]
        public static void BuildPlayableScene()
        {
            AssetDatabase.Refresh();
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // Reimport sprites with crisp pixel settings
            if (Directory.Exists("Assets/Sprites"))
            {
                foreach (var file in Directory.GetFiles("Assets/Sprites", "*.png"))
                    AssetDatabase.ImportAsset(file.Replace("\\", "/"), ImportAssetOptions.ForceUpdate);
            }

            // Create ScriptableObject configs
            if (!Directory.Exists(ConfigDir))
                Directory.CreateDirectory(ConfigDir);

            var sunset = GetOrCreatePalette("Palette_Sunset", "Sunset",
                new Color(0.106f, 0.067f, 0.078f, 1f),
                new Color(0.984f, 0.910f, 0.784f, 1f),
                new Color(0.961f, 0.718f, 0.286f, 1f),
                new Color(0.933f, 0.478f, 0.212f, 1f),
                new Color(0.851f, 0.306f, 0.231f, 1f),
                new Color(0.776f, 0.545f, 0.306f, 0.45f),
                Color.white,
                new Color(0.06f, 0.03f, 0.03f, 0.16f));

            var amber = GetOrCreatePalette("Palette_AmberCRT", "Amber CRT",
                new Color(0.078f, 0.055f, 0.031f, 1f),
                new Color(1.000f, 0.925f, 0.761f, 1f),
                new Color(1.000f, 0.722f, 0.200f, 1f),
                new Color(0.902f, 0.541f, 0.000f, 1f),
                new Color(0.722f, 0.361f, 0.078f, 1f),
                new Color(0.769f, 0.573f, 0.220f, 0.45f),
                new Color(1.00f, 0.88f, 0.62f, 1f),
                new Color(0.05f, 0.03f, 0.01f, 0.20f));

            var terracotta = GetOrCreatePalette("Palette_Terracotta", "Terracotta",
                new Color(0.122f, 0.078f, 0.094f, 1f),
                new Color(0.973f, 0.914f, 0.847f, 1f),
                new Color(0.949f, 0.651f, 0.353f, 1f),
                new Color(0.847f, 0.431f, 0.259f, 1f),
                new Color(0.725f, 0.290f, 0.243f, 1f),
                new Color(0.788f, 0.604f, 0.420f, 0.45f),
                new Color(0.96f, 0.87f, 0.82f, 1f),
                new Color(0.07f, 0.04f, 0.05f, 0.16f));

            var waveCfg = GetOrCreateWaveConfig("DefaultWaveConfig");

            // Camera
            var camGo = new GameObject("Main Camera");
            camGo.tag = "MainCamera";
            var cam = camGo.AddComponent<Camera>();
            cam.orthographic = true;
            cam.orthographicSize = 5.2f;
            cam.backgroundColor = sunset.skyColor;
            cam.clearFlags = CameraClearFlags.SolidColor;
            camGo.transform.position = new Vector3(0f, 0f, -10f);
            camGo.AddComponent<AudioListener>();

            // Warm subtle background stars
            var starsRoot = new GameObject("Starfield");
            var starSprite = CreateSolidSprite(Color.white);
            var rng = new System.Random(42);
            Color[] starColors = { sunset.creamColor, sunset.accentColor, sunset.primaryColor };
            for (int i = 0; i < 65; i++)
            {
                var star = new GameObject($"Star_{i}");
                star.transform.SetParent(starsRoot.transform, false);
                star.transform.position = new Vector3(
                    (float)(rng.NextDouble() * 16.0 - 8.0),
                    (float)(rng.NextDouble() * 10.0 - 5.0),
                    2f
                );
                float sz = rng.NextDouble() > 0.75 ? 0.07f : 0.045f;
                star.transform.localScale = new Vector3(sz, sz, 1f);
                var sr = star.AddComponent<SpriteRenderer>();
                sr.sprite = starSprite;
                Color c = starColors[rng.Next(starColors.Length)];
                c.a = 0.25f + (float)rng.NextDouble() * 0.25f;
                sr.color = c;
                sr.sortingOrder = -5;
            }

            // Ground hairline
            var floor = new GameObject("HorizonLine");
            floor.transform.position = new Vector3(0f, -4.35f, 0f);
            floor.transform.localScale = new Vector3(14.5f, 0.04f, 1f);
            var floorSr = floor.AddComponent<SpriteRenderer>();
            floorSr.sprite = starSprite;
            floorSr.color = sunset.horizonColor;
            floorSr.sortingOrder = -1;

            // Load sprites
            Sprite playerSprite = LoadSprite("player_ship");
            Sprite crabA = LoadSprite("invader_crab_a");
            Sprite crabB = LoadSprite("invader_crab_b");
            Sprite squidA = LoadSprite("invader_squid_a");
            Sprite squidB = LoadSprite("invader_squid_b");
            Sprite beetleA = LoadSprite("invader_beetle_a");
            Sprite beetleB = LoadSprite("invader_beetle_b");
            Sprite ufoSprite = LoadSprite("invader_ufo");
            Sprite bulletPlayer = LoadSprite("bullet_player");
            Sprite bulletEnemy = LoadSprite("bullet_enemy");
            Sprite bunkerSprite = LoadSprite("bunker_block");
            Sprite explosionSprite = LoadSprite("explosion");
            Sprite puRapid = LoadSprite("powerup_rapid");
            Sprite puShield = LoadSprite("powerup_shield");
            Sprite puLife = LoadSprite("powerup_life");

            // Player
            var playerGo = new GameObject("PlayerShip");
            playerGo.transform.position = new Vector3(0f, -3.85f, 0f);
            var playerSr = playerGo.AddComponent<SpriteRenderer>();
            playerSr.sprite = playerSprite;
            playerSr.sortingOrder = 3;
            var playerRb = playerGo.AddComponent<Rigidbody2D>();
            playerRb.gravityScale = 0f;
            playerRb.isKinematic = true;
            var playerCol = playerGo.AddComponent<BoxCollider2D>();
            playerCol.isTrigger = true;
            playerCol.size = new Vector2(0.85f, 0.55f);
            var playerCtrl = playerGo.AddComponent<PlayerController>();
            playerCtrl.bulletSprite = bulletPlayer;
            playerCtrl.explosionSprite = explosionSprite;

            // Invader Manager
            var invMgrGo = new GameObject("InvaderManager");
            var invMgr = invMgrGo.AddComponent<InvaderManager>();
            invMgr.waveConfig = waveCfg;
            invMgr.squidA = squidA;
            invMgr.squidB = squidB;
            invMgr.crabA = crabA;
            invMgr.crabB = crabB;
            invMgr.beetleA = beetleA;
            invMgr.beetleB = beetleB;
            invMgr.explosionSprite = explosionSprite;
            invMgr.enemyBulletSprite = bulletEnemy;

            // UFO Saucer
            var ufoGo = new GameObject("UfoSaucer");
            var ufoSr = ufoGo.AddComponent<SpriteRenderer>();
            ufoSr.sprite = ufoSprite;
            ufoSr.sortingOrder = 3;
            var ufoCol = ufoGo.AddComponent<BoxCollider2D>();
            ufoCol.isTrigger = true;
            ufoCol.size = new Vector2(0.9f, 0.45f);
            var ufo = ufoGo.AddComponent<UfoSaucer>();
            ufo.explosionSprite = explosionSprite;

            // 4 Destructible Bunkers
            var bunkersRoot = new GameObject("Bunkers");
            string[] bunkerShape = { "011110", "111111", "110011", "100001" };
            float[] bunkerCenters = { -4.6f, -1.55f, 1.55f, 4.6f };
            float blockSize = 0.28f;
            for (int b = 0; b < bunkerCenters.Length; b++)
            {
                var bunkerGo = new GameObject($"Bunker_{b}");
                bunkerGo.transform.SetParent(bunkersRoot.transform, false);
                bunkerGo.transform.position = new Vector3(bunkerCenters[b], -2.65f, 0f);
                for (int r = 0; r < bunkerShape.Length; r++)
                {
                    for (int c = 0; c < bunkerShape[r].Length; c++)
                    {
                        if (bunkerShape[r][c] != '1') continue;
                        var seg = new GameObject($"Seg_{r}_{c}");
                        seg.transform.SetParent(bunkerGo.transform, false);
                        float lx = (c - (bunkerShape[r].Length - 1) * 0.5f) * blockSize;
                        float ly = ((bunkerShape.Length - 1) * 0.5f - r) * blockSize;
                        seg.transform.localPosition = new Vector3(lx, ly, 0f);
                        seg.transform.localScale = new Vector3(0.56f, 0.56f, 1f);
                        var sr = seg.AddComponent<SpriteRenderer>();
                        sr.sprite = bunkerSprite;
                        sr.sortingOrder = 1;
                        var col = seg.AddComponent<BoxCollider2D>();
                        col.isTrigger = true;
                        col.size = new Vector2(0.5f, 0.5f);
                        seg.AddComponent<BunkerBlock>();
                    }
                }
            }

            // UI Canvas
            var canvasGo = new GameObject("HUDCanvas");
            var canvas = canvasGo.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var scaler = canvasGo.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1280, 720);
            canvasGo.AddComponent<GraphicRaycaster>();

            Font uiFont = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            if (uiFont == null) uiFont = Resources.GetBuiltinResource<Font>("Arial.ttf");

            var scoreText = MakeHudText(canvasGo.transform, "ScoreText", "SCORE 00000", uiFont, 22, sunset.creamColor,
                new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(140f, -34f), TextAnchor.MiddleLeft);
            var highText = MakeHudText(canvasGo.transform, "HighScoreText", "HIGH 00000", uiFont, 20, sunset.accentColor,
                new Vector2(0.5f, 1f), new Vector2(0.5f, 1f), new Vector2(0f, -34f), TextAnchor.MiddleCenter);
            var waveText = MakeHudText(canvasGo.transform, "WaveText", "WAVE 1", uiFont, 20, sunset.primaryColor,
                new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-190f, -34f), TextAnchor.MiddleRight);
            var livesText = MakeHudText(canvasGo.transform, "LivesText", "LIVES 3", uiFont, 22, sunset.creamColor,
                new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-80f, -34f), TextAnchor.MiddleRight);

            // CRT Scanlines Overlay
            var scanGo = new GameObject("ScanlineOverlay");
            scanGo.transform.SetParent(canvasGo.transform, false);
            var scanRt = scanGo.AddComponent<RectTransform>();
            scanRt.anchorMin = Vector2.zero;
            scanRt.anchorMax = Vector2.one;
            scanRt.offsetMin = Vector2.zero;
            scanRt.offsetMax = Vector2.zero;
            var scanImg = scanGo.AddComponent<Image>();
            scanImg.sprite = CreateScanlineSprite();
            scanImg.type = Image.Type.Tiled;
            scanImg.color = sunset.scanlineColor;
            scanImg.raycastTarget = false;

            // Overlay Panel
            var overlayGo = new GameObject("OverlayPanel");
            overlayGo.transform.SetParent(canvasGo.transform, false);
            var ovRt = overlayGo.AddComponent<RectTransform>();
            ovRt.anchorMin = Vector2.zero;
            ovRt.anchorMax = Vector2.one;
            ovRt.offsetMin = Vector2.zero;
            ovRt.offsetMax = Vector2.zero;
            var ovImg = overlayGo.AddComponent<Image>();
            ovImg.color = new Color(sunset.skyColor.r, sunset.skyColor.g, sunset.skyColor.b, 0.80f);

            var ovTitle = MakeHudText(overlayGo.transform, "OverlayTitle", "SOLAR INVADERS", uiFont, 54, sunset.accentColor,
                new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, 44f), TextAnchor.MiddleCenter, 820f, 90f);
            var ovSub = MakeHudText(overlayGo.transform, "OverlaySubtitle", "Press Space or Enter to Start", uiFont, 20, sunset.creamColor,
                new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -36f), TextAnchor.MiddleCenter, 840f, 90f);

            // Settings Panel inside Pause Overlay
            var settingsGo = new GameObject("SettingsPanel");
            settingsGo.transform.SetParent(overlayGo.transform, false);
            var setRt = settingsGo.AddComponent<RectTransform>();
            setRt.anchorMin = new Vector2(0.5f, 0.5f);
            setRt.anchorMax = new Vector2(0.5f, 0.5f);
            setRt.sizeDelta = new Vector2(760f, 48f);
            setRt.anchoredPosition = new Vector2(0f, -110f);
            var settingsSummary = MakeHudText(settingsGo.transform, "SettingsSummary",
                "Difficulty: Normal  ·  Palette: Sunset  ·  Scanlines: On  ·  Audio: On", uiFont, 18, sunset.accentColor,
                new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, TextAnchor.MiddleCenter, 760f, 44f);
            settingsGo.SetActive(false);

            // Audio, JuiceFX & GameManager
            var audioGo = new GameObject("RetroAudio");
            audioGo.AddComponent<RetroAudio>();

            var fxGo = new GameObject("JuiceFX");
            fxGo.AddComponent<JuiceFX>();

            var gmGo = new GameObject("GameManager");
            var gm = gmGo.AddComponent<GameManager>();
            gm.palettes = new[] { sunset, amber, terracotta };
            gm.waveConfig = waveCfg;
            gm.player = playerCtrl;
            gm.invaderManager = invMgr;
            gm.ufoSaucer = ufo;
            gm.bunkersRoot = bunkersRoot.transform;
            gm.horizonLine = floorSr;
            gm.scanlineOverlay = scanImg;
            gm.rapidPowerUpSprite = puRapid;
            gm.shieldPowerUpSprite = puShield;
            gm.lifePowerUpSprite = puLife;
            gm.scoreText = scoreText;
            gm.highScoreText = highText;
            gm.waveText = waveText;
            gm.livesText = livesText;
            gm.overlayPanel = overlayGo;
            gm.overlayTitle = ovTitle;
            gm.overlaySubtitle = ovSub;
            gm.settingsPanel = settingsGo;
            gm.settingsSummaryText = settingsSummary;

            if (!Directory.Exists("Assets/Scenes"))
                Directory.CreateDirectory("Assets/Scenes");

            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            Debug.Log("Solar Invaders scene built with ScriptableObject configs at " + ScenePath);
        }

        private static PaletteConfig GetOrCreatePalette(
            string assetName, string label,
            Color sky, Color cream, Color accent, Color primary,
            Color threat, Color horizon, Color tint, Color scanline)
        {
            string path = $"{ConfigDir}/{assetName}.asset";
            var asset = AssetDatabase.LoadAssetAtPath<PaletteConfig>(path);
            if (asset == null)
            {
                asset = ScriptableObject.CreateInstance<PaletteConfig>();
                AssetDatabase.CreateAsset(asset, path);
            }
            asset.paletteName = label;
            asset.skyColor = sky;
            asset.creamColor = cream;
            asset.accentColor = accent;
            asset.primaryColor = primary;
            asset.threatColor = threat;
            asset.horizonColor = horizon;
            asset.spriteTint = tint;
            asset.scanlineColor = scanline;
            EditorUtility.SetDirty(asset);
            return asset;
        }

        private static WaveConfig GetOrCreateWaveConfig(string assetName)
        {
            string path = $"{ConfigDir}/{assetName}.asset";
            var asset = AssetDatabase.LoadAssetAtPath<WaveConfig>(path);
            if (asset == null)
            {
                asset = ScriptableObject.CreateInstance<WaveConfig>();
                AssetDatabase.CreateAsset(asset, path);
            }
            EditorUtility.SetDirty(asset);
            return asset;
        }

        private static Sprite LoadSprite(string name)
        {
            return AssetDatabase.LoadAssetAtPath<Sprite>($"Assets/Sprites/{name}.png");
        }

        private static Sprite CreateSolidSprite(Color color)
        {
            var tex = new Texture2D(1, 1);
            tex.SetPixel(0, 0, color);
            tex.filterMode = FilterMode.Point;
            tex.Apply();
            return Sprite.Create(tex, new Rect(0, 0, 1, 1), new Vector2(0.5f, 0.5f), 1f);
        }

        private static Sprite CreateScanlineSprite()
        {
            var tex = new Texture2D(2, 4);
            tex.filterMode = FilterMode.Point;
            tex.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < 4; y++)
            {
                Color c = y < 2 ? new Color(0f, 0f, 0f, 1f) : new Color(0f, 0f, 0f, 0f);
                for (int x = 0; x < 2; x++) tex.SetPixel(x, y, c);
            }
            tex.Apply();
            return Sprite.Create(tex, new Rect(0, 0, 2, 4), new Vector2(0.5f, 0.5f), 1f);
        }

        private static Text MakeHudText(
            Transform parent, string name, string content, Font font, int size, Color color,
            Vector2 anchorMin, Vector2 anchorMax, Vector2 anchoredPos, TextAnchor alignment,
            float width = 260f, float height = 44f)
        {
            var go = new GameObject(name);
            go.transform.SetParent(parent, false);
            var rt = go.AddComponent<RectTransform>();
            rt.anchorMin = anchorMin;
            rt.anchorMax = anchorMax;
            rt.sizeDelta = new Vector2(width, height);
            rt.anchoredPosition = anchoredPos;

            var text = go.AddComponent<Text>();
            text.font = font;
            text.fontSize = size;
            text.fontStyle = FontStyle.Bold;
            text.color = color;
            text.alignment = alignment;
            text.text = content;
            return text;
        }
    }
}
