uniform sampler2D uAtlas;
uniform vec3 uLightDir;
uniform vec3 uWarm;
uniform vec3 uCool;
uniform float uSteps;
uniform float uNight;   // 0 = day, 1 = night
uniform vec2 uLampUV;   // atlas cell of the lamp bulb color: stays fully lit at night
uniform vec2 uGlassUV;  // atlas cell of window glass: glows warm at night
uniform vec3 uWindow;

varying vec2 vUv;
varying vec3 vWorldNormal;

void main() {
  vec3 base = texture2D(uAtlas, vUv).rgb;
  float ndl = dot(normalize(vWorldNormal), normalize(uLightDir)) * 0.5 + 0.5;
  float band = floor(ndl * uSteps) / (uSteps - 1.0);
  vec3 tint = mix(uCool, uWarm, clamp(band, 0.0, 1.0));
  vec3 col = base * tint;

  // UVs always sit at swatch centers, so a small distance test identifies the swatch.
  float isLamp = step(distance(vUv, uLampUV), 0.01);
  float isGlass = step(distance(vUv, uGlassUV), 0.01);
  col = mix(col, base * 1.25, isLamp * uNight);
  col = mix(col, uWindow, isGlass * uNight * 0.9);

  gl_FragColor = vec4(col, 1.0);
  // Linear -> sRGB for the screen. Without this every color shows much darker than its palette value.
  #include <colorspace_fragment>
}
