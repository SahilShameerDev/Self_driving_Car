const carCanvas = document.getElementById("carCanvas");
carCanvas.height = window.innerHeight;
carCanvas.width = 200;

const networkCanvas = document.getElementById("networkCanvas");
networkCanvas.height = window.innerHeight;
networkCanvas.width = 400;

const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const road = new Road(carCanvas.width / 2, carCanvas.width * 0.9);

const numberOfCars = 1;
const cars = generateCars(numberOfCars);

let bestCar = cars[0];
if(localStorage.getItem("bestBrain")){
  for(let i=0; i<cars.length; i++){
    cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
    if(i!=0){
      NeuralNetwork.mutate(cars[i].brain,0.1);
    }
  }
}

const traffic = [
 
  new Car(road.getLaneCenter(1), -100, 30, 50, "DUMMY",1, getRandomColor()),
  new Car(road.getLaneCenter(0), -300, 30, 50, "DUMMY",1, getRandomColor()),
  new Car(road.getLaneCenter(2), -300, 30, 50, "DUMMY",1, getRandomColor()),
  new Car(road.getLaneCenter(0), -500, 30, 50, "DUMMY",1, getRandomColor()),
  new Car(road.getLaneCenter(1), -500, 30, 50, "DUMMY",1, getRandomColor()),
  new Car(road.getLaneCenter(1), -700, 30, 50, "DUMMY",1, getRandomColor()),
  new Car(road.getLaneCenter(2), -700, 30, 50, "DUMMY",1, getRandomColor()),
];


const animate = (time) => {
  for (let i = 0; i < traffic.length; i++) {
    traffic[i].update(road.borders, []);
  }
  carCtx.clearRect(0, 0, carCanvas.width, carCanvas.height);
  for(let i=0; i<cars.length; i++){
    cars[i].update( road.borders, traffic );
  }
  for(const car of cars){
      // Primary fitness is based on distance traveled (smaller 'y' is better)
      car.fitness = -car.y;

      // Penalize for being off the center of the lane
      const laneIndex = road.getLane(car.x);
      const laneCenter = road.getLaneCenter(laneIndex);
      const distFromCenter = Math.abs(car.x - laneCenter);
      
      // Apply a penalty. Squaring it makes larger deviations much worse.
      car.fitness -= (distFromCenter / (road.width/2))**2;
  }

  const undamagedCars = cars.filter(c => !c.damaged);
  bestCar = undamagedCars.find(
    c=>c.fitness === Math.max(...undamagedCars.map(c=>c.fitness))
  ) || cars[0];

  carCtx.save();
  carCtx.translate(0, -bestCar.y + carCanvas.height * 0.5);
  road.draw(carCtx);
  for (let i = 0; i < traffic.length; i++) {
    traffic[i].draw(carCtx);
  }

  carCtx.globalAlpha = 0.2;
  
  for(let i = 0 ; i<cars.length; i++){
    cars[i].draw(carCtx);
  }

  carCtx.globalAlpha = 1;
  bestCar.draw(carCtx, true);
  
  carCtx.restore();
  networkCtx.lineDashOffset = -time / 50;
  Visualizer.drawNetwork(networkCtx, bestCar.brain);
  requestAnimationFrame(animate);
};

function generateCars(N){
  const cars = [];
  for (let i = 1; i <= N; i++) {
    cars.push(new Car(road.getLaneCenter(1), 100, 30, 50, "AI"));
  }
  return cars;
}

function save(){
  localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
  console.log("Brain saved!");
}

function discard(){
  localStorage.removeItem("bestBrain");
}



animate();
