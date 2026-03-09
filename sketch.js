let followers=[];
let attractors=[];
let inputBox;

let sentences=[];
let frozenWords=[];

function setup(){
createCanvas(800,800);
textFont("Courier New");
textSize(12);

inputBox=createInput();
inputBox.position(300,20);
inputBox.attribute("placeholder","Type word + press ENTER");
inputBox.size(200);
inputBox.changed(addUserWord);

//initial words
for(let i=0;i<30;i++){
followers.push(new WordFollower(
random(width),
random(height),
random(words)
));
}
}

let words=[
"the","a","and","but","or","so","if","when","while","as",
"in","on","under","above","between","through","with","without","before","after",
"soft","silent","distant","restless","fading","hidden","endless","fragile","quiet","wild",
"night","morning","river","wind","sky","shadow","light","rain","stone","forest",
"dream","memory","voice","heart","breath","echo","flame","tide","path","horizon",
"moves","drifts","falls","rises","waits","lingers","returns","fades","gathers","carries",
"slowly","quietly","softly","again","away","here","there","almost","still","never",
"like","into","toward","beyond","inside","across","along","around","beneath","beside",
"someone","something","nothing","everything","this","that","these","those","another","each",
"becoming","remembering","forgetting","wandering","holding","breaking","touching","leaving","finding","beginning"
];

function addUserWord(){
let w=inputBox.value().trim();

if(w.length>0){
followers.push(new WordFollower(
random(width),
random(height),
w
));
}

inputBox.value("");
}

function draw(){

background(20);

for(let f of followers){
f.flock(followers);
f.applyAttractors();
f.update();
f.display();
}

drawMemoryPanel();
detectClusters();
}

function mousePressed(){

for(let f of followers){

if(dist(mouseX,mouseY,f.pos.x,f.pos.y) < f.size){

f.frozen = !f.frozen;

if(f.frozen){
if(!frozenWords.includes(f.text)){
frozenWords.push(f.text);
}
}else{
frozenWords = frozenWords.filter(w=>w!==f.text);
}

return;
}
}
}

class Attractor{
constructor(word){
this.word=word;
this.radius=50;
}
}

class WordFollower{

constructor(x,y,t){

this.pos=createVector(x,y);
this.vel=p5.Vector.random2D();
this.acc=createVector();

this.text=t;

this.maxSpeed=1;
this.turnResistance=1.3;

this.size=textWidth(this.text)+12;

this.frozen=false;

this.history=[];
this.maxHistory=120;
}

applyForce(f){
this.acc.add(f);
}

flock(others){

if(this.frozen) return;

let sepDist=70;
let cohDist=140;

let sep=createVector();
let coh=createVector();

let sepCount=0;
let cohCount=0;

for(let o of others){

if(o==this) continue;

let d=p5.Vector.dist(this.pos,o.pos);

// separation
if(d<sepDist && d>0){
let diff=p5.Vector.sub(this.pos,o.pos);
diff.normalize();
diff.div(d);
sep.add(diff);
sepCount++;
}

// cohesion
if(d<cohDist){
coh.add(o.pos);
cohCount++;
}
}

if(sepCount>0){
sep.div(sepCount);
sep.setMag(0.2);
this.applyForce(sep);
}

if(cohCount>0){
coh.div(cohCount);

let steer=p5.Vector.sub(coh,this.pos);
steer.setMag(0.05);
this.applyForce(steer);
}
}

applyAttractors(){

if(this.frozen) return;

for(let a of attractors){

if(a.word==this) continue;

let d=dist(this.pos.x,this.pos.y,a.word.pos.x,a.word.pos.y);

if(d<a.radius){
let pull=p5.Vector.sub(a.word.pos,this.pos);
pull.setMag(0.3);
this.applyForce(pull);
}
}
}

update(){

if(this.frozen){
return;
}


this.vel.add(this.acc);


let forward=p5.Vector.fromAngle(this.vel.heading());
this.vel.lerp(forward,0.02);

this.vel.limit(this.maxSpeed);
this.pos.add(this.vel);

this.vel.mult(this.turnResistance);

this.acc.mult(0);

//path history
this.history.push(this.pos.copy());

if(this.history.length>this.maxHistory){
this.history.shift();
}

if(this.pos.x<0)this.pos.x=width;
if(this.pos.x>width)this.pos.x=0;
if(this.pos.y<0)this.pos.y=height;
if(this.pos.y>height)this.pos.y=0;
}

display(){

push();

//glow
if(this.frozen){
drawingContext.shadowBlur=25;
drawingContext.shadowColor="white";
}

fill(255);
noStroke();

//curved word
for(let i=0;i<this.text.length;i++){

let idx=this.history.length-1-i*10;

if(idx<=1) continue;

let pos=this.history[idx];
let prev=this.history[idx-1];

let angle=atan2(pos.y-prev.y,pos.x-prev.x);

push();
translate(pos.x,pos.y);
rotate(angle);

text(this.text[this.text.length-1-i],0,0);

pop();
}

pop();
}
}

function detectClusters(){

for(let f of followers){

let nearby=[];

for(let o of followers){

if(o==f) continue;

let d=p5.Vector.dist(f.pos,o.pos);

if(d<60){
nearby.push(o.text);
}
}

if(nearby.length>=2){

let sentence=[f.text,...nearby.slice(0,2)].join(" ");

if(!sentences.includes(sentence)){
sentences.push(sentence);

if(sentences.length>8){
sentences.shift();
}
}
}
}
}


function drawMemoryPanel(){

let panelH = 160;

fill(255);
noStroke();
rect(0, height-panelH, width, panelH);

fill(0);
textSize(14);
textAlign(LEFT,TOP);

let y = height-panelH + 15;

for(let s of sentences){
text(s, 20, y, width-40, 40);
y += 12;
}

y += 10;

for(let w of frozenWords){
text(w, 20, y, width-40, 40);
y += 12;
}

}
