// Coordinates are measured on the supplied 640 × 360 open-door frame.
// The entrance sits one camera unit away and the rear wall sits two units away.
const fragment = `
precision highp float;
uniform sampler2D frame;
uniform vec2 viewport, imageSize;
uniform float fit, travel;
void main() {
  vec2 pixel = vec2(gl_FragCoord.x, viewport.y - gl_FragCoord.y);
  vec2 ratios = viewport / imageSize;
  float scale = mix(max(ratios.x, ratios.y), min(ratios.x, ratios.y), fit);
  vec2 uv = (pixel - viewport * .5) / (imageSize * scale) + .5;
  vec2 axis = vec2(320., 193.) / vec2(640., 360.);
  vec2 ray = uv - axis;
  vec2 side = vec2(208., ray.y < 0. ? 61. : 120.) / vec2(640., 360.);
  vec2 hits = side / max(abs(ray), vec2(.00001));
  float depth = clamp(travel + min(hits.x, hits.y), 1., 2.);
  vec2 source = axis + ray * (depth - travel) / depth;
  vec3 color = texture2D(frame, clamp(source, 0., 1.)).rgb;
  if(any(lessThan(source,vec2(0.))) || any(greaterThan(source,vec2(1.)))) color=vec3(.031,.035,.051);
  float rear = smoothstep(1.62, 1.99, depth);
  float reveal = max(rear * smoothstep(.60,1.30,travel), smoothstep(1.06,1.55,travel));
  gl_FragColor = vec4(color,1. - reveal);
}`;

export function flyThrough(video:HTMLVideoElement, canvas:HTMLCanvasElement) {
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
  if(!gl)return false;
  const program=gl.createProgram();
  if(!program)return false;
  for(const [type,code] of [[gl.VERTEX_SHADER,'attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}'],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,code);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return false}
  canvas.width=Math.round(canvas.clientWidth);canvas.height=Math.round(canvas.clientHeight);
  gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const point=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);
  gl.uniform2f(gl.getUniformLocation(program,'viewport'),canvas.width,canvas.height);
  gl.uniform2f(gl.getUniformLocation(program,'imageSize'),video.videoWidth,video.videoHeight);
  gl.uniform1f(gl.getUniformLocation(program,'fit'),getComputedStyle(video).objectFit==='contain'?1:0);
  const distance=gl.getUniformLocation(program,'travel'), start=performance.now();
  function draw(now:number){
    const t=Math.min(1,(now-start)/1650);
    gl!.uniform1f(distance,1.55*t*t*(3-2*t));gl!.drawArrays(gl!.TRIANGLES,0,3);
    if(t<1 && !gl!.isContextLost()){requestAnimationFrame(draw);return}
    canvas.remove();gl!.deleteBuffer(buffer);gl!.deleteTexture(texture);gl!.deleteProgram(program);
  }
  draw(start);
  return true;
}
