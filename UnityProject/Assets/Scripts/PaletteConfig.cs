using UnityEngine;

namespace SolarInvaders
{
    [CreateAssetMenu(fileName = "PaletteConfig", menuName = "Solar Invaders/Palette Config")]
    public class PaletteConfig : ScriptableObject
    {
        public string paletteName = "Sunset";
        public Color skyColor = new Color(0.106f, 0.067f, 0.078f, 1f);      // #1B1114
        public Color creamColor = new Color(0.984f, 0.910f, 0.784f, 1f);    // #FBE8C8
        public Color accentColor = new Color(0.961f, 0.718f, 0.286f, 1f);   // #F5B749
        public Color primaryColor = new Color(0.933f, 0.478f, 0.212f, 1f);  // #EE7A36
        public Color threatColor = new Color(0.851f, 0.306f, 0.231f, 1f);   // #D94E3B
        public Color horizonColor = new Color(0.776f, 0.545f, 0.306f, 0.45f);
        public Color spriteTint = Color.white;
        public Color scanlineColor = new Color(0.06f, 0.03f, 0.03f, 0.16f);
    }
}
