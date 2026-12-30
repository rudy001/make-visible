'use strict';
// Fixed light sculpture. Rotate the lens around a single buffer.
function LightGrove(canvas, background, coordinates = grove) {
  const gl=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true,antialias:false});
  if(!gl)throw Error('WebGL 2');
  const uniforms=`#version 300 es
    precision highp float;
    uniform vec4 view; // radians, time, exposure, magnification
    uniform vec2 resolution;
  `;
  function program(vs,fs){
    const p=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const s=gl.createShader(type);
      gl.shaderSource(s,uniforms+code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const a=gl.getUniformLocation(p,'view'),b=gl.getUniformLocation(p,'resolution');
    return args=>{gl.useProgram(p);gl.uniform4fv(a,args);gl.uniform2f(b,canvas.width,canvas.height)};
  }
  const paper=program(`
    out vec2 st;
    void main(){
      st=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(st*2.-1.,0.,1.);
    }`,`
    in vec2 st;
    uniform sampler2D art;
    out vec4 frag;
    void main(){
      vec2 p=vec2(st.x,1.-st.y);
      vec3 c=texture(art,p).rgb;
      float t=view.y;
      float warmth=pow(max(0.,c.r-c.g*.78),2.)*smoothstep(.62,.69,p.y);
      c+=vec3(.38,.23,.054)*warmth*(.56+.44*sin(t*1.5+floor(p.x*20.)));
      c+=vec3(.035,.11,.12)*exp(-4.*length((p-vec2(.5,.32))*vec2(1.,1.78)));
      frag=vec4(c,1.);
    }`);
  const lights=program(`
    layout(location=0) in vec4 position;
    out vec4 color;
    void main(){
      float a=view.x, t=view.y;
      vec3 p=position.xyz;
      p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
      float d=1.-p.z/2.9;
      vec2 offset=vec2(0.,.37);
      vec2 scale=vec2(1.,resolution.x/resolution.y)*view.w;
      gl_Position=vec4(offset*d+2.*scale*p.xy,0.,d);
      float f=position.w;
      float v=.83+.17*cos(230.*f+t*(1.+f));
      gl_PointSize=max(3.,resolution.x*.031*view.w*(.69+.48*f+.29*pow(f,10.))/d);
      vec3 tint=mix(vec3(1.,.39,.046),vec3(1.,.76,.19),clamp(.4+1.64*p.y+.19*f,0.,1.));
      tint=mix(tint,vec3(.51,1.,.78),smoothstep(.929,.993,f));
      color=vec4(tint,v*smoothstep(f*.68,.28+f*.7,view.z));
    }`,`
    in vec4 color;
    out vec4 frag;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float d=dot(q,q);
      float pin=exp(-d*151.);
      float rays=exp(-min(abs(q.x),abs(q.y))*63.-length(q)*4.);
      vec3 s=color.rgb*(2.*pin+.253*exp(-18.*d)+.027*exp(-3.*d)+rays*.24);
      frag=vec4((s+vec3(.47,.47,.67)*pin*pin)*color.w,1.);
    }`);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,background);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,coordinates,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
  return function render(angle,time=0,lit=1,scale=1.095){
    const args=[angle,time,lit,scale];
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.disable(gl.BLEND);
    paper(args);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    lights(args);gl.drawArrays(gl.POINTS,0,coordinates.length/4);
    return canvas;
  };
}
