uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uLight;
uniform float uNight;
varying vec3 vPos;

void main() {
  float w = sin(vPos.x * 1.7 + uTime * 1.2)
          + sin(vPos.y * 2.1 - uTime * 0.9)
          + sin(vPos.z * 1.9 + uTime * 1.1);
  float streak = step(1.9, w);
  vec3 col = mix(uDeep, uLight, streak);
  col *= mix(vec3(1.0), vec3(0.28, 0.34, 0.62), uNight); // moonlit at night
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
