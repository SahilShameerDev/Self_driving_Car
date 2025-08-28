class Sensor {
  constructor(car) {
    this.car = car;
    this.rayCount = 5;
    this.rayLength = 150;
    this.raysSpread = Math.PI / 2;
    this.rays = [];
    this.readings = [];
  }

  update(roadBorders, traffic) {
    this.#castRays();
    this.readings = [];
    for (let i = 0; i < this.rays.length; i++) {
      this.readings.push(this.#getRayIntersection(this.rays[i], roadBorders, traffic));
    }
  }

  #getRayIntersection(ray, roadBorders, traffic) {
    let touches = [];
    for (let i = 0; i < roadBorders.length; i++) {
      const touch = getIntersection(
        ray[0],
        ray[1],
        roadBorders[i][0],
        roadBorders[i][1]
      );
 

      if (touch) {
        touches.push(touch);
      }

      for (let i = 0; i < traffic.length; i++) {
        const poly = traffic[i].polygon;
        for(let j = 0; j < poly.length; j++) {
          const value = getIntersection(
            ray[0],
            ray[1],
            poly[j],
            poly[(j + 1) % poly.length]
          );
          if (value) {
            touches.push(value);
          }
        }
      }
    }

    if (touches.length === 0) {
      return null;
    } else {
      const offsets = touches.map((touch) => touch.offset);
      const minOffset = Math.min(...offsets);
      return touches.find((touch) => touch.offset === minOffset);
    }
  }

  #castRays() {
    this.rays = [];
    for (let i = 0; i < this.rayCount; i++) {
      const angle =
        lerp(
          this.raysSpread / 2,
          -this.raysSpread / 2,
          this.rayCount === 1 ? 0.5 : i / (this.rayCount - 1)
        ) + this.car.angle;
      const start = { x: this.car.x, y: this.car.y };
      const end = {
        x: this.car.x - Math.sin(angle) * this.rayLength,
        y: this.car.y - Math.cos(angle) * this.rayLength,
      };
      this.rays.push([start, end]);
    }
  }
  draw(ctx) {
    for (let i = 0; i < this.rays.length; i++) {
      let ends = this.rays[i][1];
      if (this.readings[i]) {
        ends = this.readings[i];
      }
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "yellow";
      const start = this.rays[i][0];

      ctx.moveTo(start.x, start.y);
      ctx.lineTo(ends.x, ends.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "black";
      

      ctx.moveTo(this.rays[i][1].x, this.rays[i][1].y);
      ctx.lineTo(ends.x, ends.y);
      ctx.stroke();
    }
  }
}
