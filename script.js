/* RESET SCROLL */
window.scrollTo(0,0);

/* BASIC SETUP */
const canvas = document.getElementById("canvas");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  3000
);

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

/* LIGHT */
const light = new THREE.PointLight(0xffffff,3);
light.position.set(0,5,10);
scene.add(light);

/* TEXTURE */
const loader = new THREE.TextureLoader();
scene.background = loader.load("textures/space.jpg");

/* STARS */
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(8000*3);

for(let i=0;i<starPos.length;i++){
  starPos[i] = (Math.random()-0.5)*4000;
}

starGeo.setAttribute("position", new THREE.BufferAttribute(starPos,3));

const stars = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({
    color:0xffffff,
    size:0.8,
    opacity:0.8,
    transparent:true
  })
);

scene.add(stars);

/* UI */
const step1Text = document.getElementById("step1Text");
const step2UI = document.getElementById("step2UI");
const step3Text = document.getElementById("step3Text");
const planetTitle = document.getElementById("planetTitle");
const planetDesc = document.getElementById("planetDesc");

/* SCROLL */
let scrollY = 0;
let smoothScroll = 0; // 🔥 FIX

window.addEventListener("scroll",()=>{
  scrollY = window.scrollY;
});

/* STEP1 */
const earth = new THREE.Mesh(
  new THREE.SphereGeometry(3,64,64),
  new THREE.MeshStandardMaterial({
    map: loader.load("textures/earth.jpg"),
    transparent:true
  })
);
scene.add(earth);

/* STEP2 */
const step2Group = new THREE.Group();
scene.add(step2Group);
step2Group.visible = false;

/* PLANET DATA */
const planetData = [
  {name:"Mercury",desc:`The closest planet to the Sun, with a rocky and cratered surface.`,tex:"textures/mercury.jpg"},
  {name:"Venus",desc:`A planet covered in thick clouds with intense heat trapped inside.`,tex:"textures/venus.jpg"},
  {name:"Earth",desc:`The only known planet that supports life with water and atmosphere.`,tex:"textures/earth.jpg"},
  {name:"Mars",desc:`A dusty red planet with mountains, valleys, and ancient river traces.`,tex:"textures/mars.jpg"},
  {name:"Jupiter",desc:`The largest planet, known for its massive storms and Great Red Spot.`,tex:"textures/jupiter.jpg"},
  {name:"Saturn",desc:`Famous for its stunning rings made of ice and rock particles.`,tex:"textures/saturn.jpg"},
  {name:"Uranus",desc:`An icy planet that rotates on its side unlike any other world.`,tex:"textures/uranus.jpg"},
  {name:"Neptune",desc:`A deep blue planet with powerful winds and distant icy storms.`,tex:"textures/neptune.jpg"},
  {name:"Pluto",desc:`A small dwarf planet located at the edge of our solar system.`,tex:"textures/pluto.jpg"}
];

const planets = [];
let target = 0;

planetData.forEach((p)=>{
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.2,32,32),
    new THREE.MeshStandardMaterial({
      map: loader.load(p.tex)
    })
  );
  step2Group.add(mesh);
  planets.push(mesh);
});

function updateStep2(){
  planets.forEach((p,i)=>{
    let off = i - target;
    p.position.set(off*4, 0, -Math.abs(off)*2);
    let scale = Math.abs(off) < 0.5 ? 2 : 0.7;
    p.scale.set(scale,scale,scale);
  });

  planetTitle.innerText = planetData[target].name;
  planetDesc.innerHTML = planetData[target].desc;
}

/* STEP3 */
const solar = new THREE.Group();
scene.add(solar);
solar.visible = false;

const pivots = [];
const dist = [25,35,45,55,70,85,100,115,130];

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(12,64,64),
  new THREE.MeshBasicMaterial({
    map: loader.load("textures/sun.jpg")
  })
);
solar.add(sun);

planetData.forEach((p,i)=>{

  const orbit = new THREE.Mesh(
    new THREE.RingGeometry(dist[i]-0.3, dist[i]+0.3, 128),
    new THREE.MeshBasicMaterial({
      color:0xffffff,
      opacity:0.4,
      transparent:true,
      side:THREE.DoubleSide
    })
  );

  orbit.rotation.x = Math.PI/2;
  solar.add(orbit);

  const pivot = new THREE.Object3D();

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(2,32,32),
    new THREE.MeshStandardMaterial({
      map: loader.load(p.tex)
    })
  );

  mesh.position.x = dist[i];
  pivot.add(mesh);

  solar.add(pivot);
  pivots.push(pivot);
});

/* ANIMATION */
function animate(){

  requestAnimationFrame(animate);

  earth.rotation.y += 0.003;
  stars.rotation.y += 0.0005;

  /* 🔥 SMOOTH SCROLL */
  smoothScroll += (scrollY - smoothScroll) * 0.08;
  let step = smoothScroll / window.innerHeight;

  if(step < 0.55){

    earth.visible = true;
    step2Group.visible = false;
    solar.visible = false;

    step1Text.style.opacity = 1;
    step2UI.style.opacity = 0;
    step3Text.style.opacity = 0;

    let p = step / 0.55;

    step1Text.style.transform =
      `translate(-50%, calc(-50% - ${p*200}px))`;

    let baseZ = window.innerWidth < 768 ? 12 : 10;
    camera.position.z = baseZ - p*7;

    camera.lookAt(0,0,0);
    earth.material.opacity = 1 - p;
  }

  else if(step < 1.5){

    earth.visible = false;
    step2Group.visible = true;
    solar.visible = false;

    step1Text.style.opacity = 0;
    step2UI.style.opacity = 1;
    step3Text.style.opacity = 0;

    camera.position.set(0,0, window.innerWidth < 768 ? 12 : 10);
    camera.lookAt(0,0,0);

    let local = step - 0.55;
    target = Math.floor(local * planetData.length);
    target = Math.max(0, Math.min(planetData.length-1, target));

    updateStep2();
  }

  else{

    earth.visible = false;
    step2Group.visible = false;
    solar.visible = true;

    step1Text.style.opacity = 0;
    step2UI.style.opacity = 0;
    step3Text.style.opacity = 1;

    camera.position.set(0,60, window.innerWidth < 768 ? 240 : 200);
    camera.lookAt(0,0,0);

    pivots.forEach((p,i)=>{
      p.rotation.y += 0.01/(i+1);
    });
  }

  renderer.render(scene,camera);
}

animate();

/* RESIZE */
window.addEventListener("resize",()=>{
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});