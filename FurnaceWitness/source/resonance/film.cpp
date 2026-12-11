// Offline macro photography of a vibrating plate. Writes 8-bit RGB frames to stdout.
// clang++ -O3 -std=c++17 film.cpp -o film
// ./film width height fps firstFrame frameCount | ffmpeg -f rawvideo -pix_fmt rgb24 ...
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <random>
#include <vector>

using namespace std;
constexpr float pi = 3.14159265f;
constexpr float tau = 2*pi;
float sq(float x) { return x*x; }
float saturate(float x) { return min(1.f,max(0.f,x)); }
float ease(float start, float stop, float x) {
    x = saturate((x-start)/(stop-start));
    return x*x*(3-2*x);
}
float mix(float a,float b,float weight) { return a+(b-a)*weight; }
mt19937 engine(618);
float rand01() { return uniform_real_distribution<float>(0,1)(engine); }
float normal() { return rand01()+rand01()+rand01()-1.5f; }

struct Grain {
    float x,y,r,amplitude,phase,radius,shine,driftX,driftY;
};
vector<Grain> grains;
void sprinkle(float a,float r,float scatter,float brightness,float height) {
    float spread=scatter*(.16f+2.5f*sq(rand01()));
    r+=normal()*spread;
    a+=normal()*spread/max(.12f,r);
    float glint=rand01();
    grains.push_back({r*cosf(a),r*sinf(a),r,height*powf(rand01(),5),tau*rand01(),
        .00032f+.0006f*sq(rand01()),brightness*(.18f+1.9f*sq(glint)+18*powf(glint,28)),
        normal(),normal()});
}

void makePlate() {
    // Twelve overlapping standing-wave lobes with finer subsidiary nodes.
    for (int i=0;i<190000;i++) {
        float base=tau*(i%12)/12;
        float u=rand01()*tau;
        float layer=rand01();
        float radius=.53f+.34f*cosf(u);
        float angle=base+.401f*sinf(u)*(1-.39f*cosf(u));
        float intensity=1;
        if(layer<.22f) {
            radius=.522f+.244f*cosf(u);
            angle=base+pi/12+.282f*sinf(u)*(1+.33f*cosf(u));
            intensity=.36f;
        } else if(layer<.36f) {
            radius=.64f+.23f*cosf(u);
            angle=base+.193f*sinf(u)*(1-.46f*cosf(u));
            intensity=.51f;
        } else if(layer<.48f) {
            float family=int(rand01()*11)/11.f;
            radius=.53f+(.34f-.083f*family)*cosf(u);
            angle=base+(.397f-.155f*family)*sinf(u);
            intensity=.22f;
        }
        sprinkle(angle,radius,.009f,intensity*(.6f+.55f*sq(cosf(u))),.032f);
    }
    for(int i=0;i<65000;i++) {
        float a=tau*rand01(), r=sqrtf(.03f+.925f*rand01());
        sprinkle(a,r,.006f,.085f,.018f);
    }
    for(int i=0;i<20000;i++) {
        float a=tau*rand01();
        sprinkle(a,.954f+.012f*int(rand01()*3),.002f,.28f,.001f);
    }
}

struct Camera {
    float pitchSin,pitchCos,yawSin,yawCos,distance,focusY,focusZ,focal,macro;
    Camera(float t,float width,float height) {
        float rise=ease(.55f,4.8f,t);
        float elevation=.121f+.026f*t+(pi/2-.121f-.026f*t)*rise;
        pitchSin=sinf(elevation);
        pitchCos=cosf(elevation);
        float angle=.11f*t+.13f*rise;
        yawSin=sinf(angle);
        yawCos=cosf(angle);
        focusY=mix(-.54f,0,ease(1.15f,4.97f,t));
        focusZ=.012f*(1-rise);
        macro=1-ease(1.1f,4.4f,t);
        focal=height*1.09f;
        float fullScale=.448f*min(height,width);
        float startScale=min(height,width*1.25f)*(2.7f-.25f*min(t,2.6f));
        float scale=expf(mix(logf(startScale),logf(fullScale),ease(.97f,5.09f,t)));
        // Accelerate into the optical axis. Keep in sync with the live aperture.
        scale*=expf(3.25f*sq(saturate((t-5.55f)/2.45f)));
        distance=focal/scale;
    }
};

struct Sensor {
    int width,height;
    vector<float> exposure, bloom, buffer;
    vector<unsigned char> rgb;
    int bw,bh;
    Sensor(int w,int h):width(w),height(h),exposure(w*h),rgb(w*h*3) {
        bw=(w+3)/4; bh=(h+3)/4;
        bloom.resize(bw*bh); buffer.resize(bw*bh);
    }
    void bead(float x,float y,float radius,float light) {
        if(x<-radius || x>width+radius || y<-radius || y>height+radius)return;
        int x0=max(0,int(x-radius)),x1=min(width-1,int(x+radius));
        int y0=max(0,int(y-radius)),y1=min(height-1,int(y+radius));
        float inv=1/sq(radius);
        for(int j=y0;j<=y1;j++) {
            float depth=1-sq(y-j)*inv;
            for(int i=x0;i<=x1;i++) {
                float falloff=depth-sq(x-i)*inv;
                if(falloff>0)exposure[j*width+i]+=light*falloff;
            }
        }
    }
    void scatter(const Camera& c,float t) {
        fill(exposure.begin(),exposure.end(),0.f);
        float release=1-ease(2.25f,4.95f,t);
        float drift=.014f*release+.0016f;
        for (const Grain& g: grains) {
            float wave=sinf(g.r*34-5*t+g.x*9)+.55f*cosf(g.x*24+t*4+g.y*5);
            float surge=sinf(g.phase+t*(3.4f+g.amplitude*100));
            float x=g.x+drift*(g.driftX+.07f*surge)+.007f*release*wave;
            float y=g.y+drift*(g.driftY+.07f*surge)+.005f*release*wave;
            float u=x*c.yawCos-y*c.yawSin;
            float v=x*c.yawSin+y*c.yawCos-c.focusY;
            float z=release*(.009f*(wave+1.55f)+g.amplitude*sq(1+surge)*(.53f+.24f*wave));
            z+=.0013f*sq(surge+.5f);
            float dune = expf(-sq((v-.011f*sinf(17*u+3*t))/.038f));
            float ridge = .023f + .016f*cosf(12*u+4*t) + .007f*sinf(22*u-2*t);
            z += c.macro*dune*(ridge+.7f*g.amplitude*sq(surge+1.f));
            float depth=c.distance+v*c.pitchCos-(z-c.focusZ)*c.pitchSin;
            if(depth<.016f) continue;
            float proj=c.focal/depth;
            float X=width*.5f+u*proj;
            float Y=height*.5f-(v*c.pitchSin+(z-c.focusZ)*c.pitchCos)*proj;
            if(X<-64||Y<-64||X>width+64||Y>height+64)continue;
            float coc=min(.020f*height,abs(depth-c.distance)*proj*.026f*c.macro);
            float size=g.radius*proj;
            float radius=sqrtf(sq(size)+sq(coc)+1.12f);
            float glint=powf(max(0.f,cosf(2.7f*t+g.phase+wave*.65f)),16);
            float spark=(.52f+glint*3.6f)*(.84f+.26f*wave);
            float macroKey=.022f+3.4f*dune+.26f*expf(-sq(v/.18f));
            float energy=g.shine*spark*mix(macroKey,1.75f,1-c.macro);
            float light=energy*min(1.f,(sq(size)+.23f)/sq(radius));
            // Importance sample deep bokeh. A fixed seed prevents temporal noise.
            float probability=max(.055f,min(1.f,12.f/sq(radius)+light*45.f));
            if (g.phase/tau>probability)continue;
            light/=probability;
            bead(X,Y,radius,light);
            if (c.macro>.2f && z>.002f) {
                float reflection=Y+2*z*c.pitchCos*proj;
                bead(X,reflection,radius*1.46f,light*.09f*c.macro);
            }
        }
    }
    void glow() {
        fill(bloom.begin(),bloom.end(),0.f);
        for(int y=0;y<height;y++)
            for(int x=0;x<width;x++)bloom[y/4*bw+x/4]+=min(3.f,exposure[y*width+x])/16;
        for(int k=0;k<3;k++){
            for(int y=0;y<bh;y++)for(int x=0;x<bw;x++){
                float s=0;
                for(int j=max(0,x-4);j<=min(bw-1,x+4);j++)s+=bloom[y*bw+j];
                buffer[y*bw+x]=s/9;
            }
            for(int y=0;y<bh;y++)for(int x=0;x<bw;x++){
                float s=0;
                for(int j=max(0,y-4);j<=min(bh-1,y+4);j++)s+=buffer[j*bw+x];
                bloom[y*bw+x]=s/9;
            }
        }
    }
    static unsigned char grade(float x) {
        return (unsigned char) (255*sqrtf(saturate(x/(1+x))));
    }
    void develop(const Camera& c,float t) {
        for(int y=0;y<height;y++)for(int x=0;x<width;x++) {
            int i=y*width+x;
            float u=(x-width*.5f)/height, v=(height*.5f-y)/height;
            float distance=c.distance/max(.002f,c.pitchSin-v*height/c.focal*c.pitchCos);
            float U=u*height/c.focal*distance*c.pitchSin;
            float V=c.focusY+v*height/c.focal*distance;
            float r=sqrtf(U*U+V*V);
            float vignette=1/(1+1.7f*(u*u+v*v));
            float light=exposure[i],haze=bloom[y/4*bw+x/4];
            float key=sq(.85f*U-.55f*V)/(.001f+r*r);
            float noise=(float((unsigned(i)*2654435761u ^ (unsigned(i)*137617u>>5))%1024)/1024-.5f);
            float steel=(.0014f+.004f*key+.0008f*noise+.0006f*sinf(r*1320))*
                ease(.11f,.32f,r)*ease(1.003f,.989f,r);
            float edge=ease(.005f,.001f,abs(r-.994f))*(.01f+.16f*key*key);
            float cool=(steel+edge)*ease(2.9f,4.55f,t)+.005f*c.macro*sq(1-v);
            float warmth=.14f*haze+.015f*c.macro*expf(-sq(v*6));
            float L=light*vignette;
            rgb[3*i]=grade(.0011f+vignette*(cool*.54f+warmth)+L*1.14f);
            rgb[3*i+1]=grade(.00155f+vignette*(cool+warmth*.255f)+L*(.238f+.16f*saturate(L)));
            rgb[3*i+2]=grade(.0039f+vignette*(cool*1.84f+warmth*.11f)+L*(.092f+.122f*saturate(L)));
        }
    }
};
int main(int argc,char** argv) {
    if(argc!=6)return 1;
    int w=atoi(argv[1]),h=atoi(argv[2]),fps=atoi(argv[3]);
    int start=atoi(argv[4]),count=atoi(argv[5]);
    makePlate();
    Sensor film(w,h);
    for(int n=start;n<start+count;n++) {
        float t=float(n)/fps;
        Camera camera(t,w,h);
        film.scatter(camera,t);
        film.glow();
        film.develop(camera,t);
        fwrite(film.rgb.data(),1,film.rgb.size(),stdout);
    }
}
