// IAT 806 · In-class · 00 STARTER (State Machine)
// ------------------------------------------------------------
// Creatures that wander around, chase the mouse when it comes
// close, and run away when you click near them.
//
// This sketch WORKS. That is not the question today.
// The question is: what happens when we have to change it?
// ------------------------------------------------------------
const STATES = {
  // objects // hashmap // or dictionary in Python
  fleeing: "fleeing",
  chasing: "chasing",
  wandering: "wandering",
};
let creatures = [];
let video;
let handPose;

async function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  handPose = await ml5.handPose();
  handPose.detectStart(video, gotHands);
  for (let i = 0; i < 20; i++) {
    let type;
    if (random() < 0.5) {
      type = "brave";
    } else {
      type = "timid";
    }
    creatures.push(new Creature(random(width), random(height), type));
  }
}
function gotHands(results) {
  hands = results;
}
function draw() {
  background(240);
  image(video, 0, 0);
  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    for (let j = 0; j < hand.keypoints.length; j++) {
      let keypoint = hand.keypoints[j];
      fill(0, 255, 0);
      noStroke();
      circle(keypoint.x, keypoint.y, 10);
    }
  }
  for (let c of creatures) {
    let target = { x: mouseX, y: mouseY };
    c.update(target);
    c.show(target);
  }

  noStroke();
  fill(0);
  textSize(12);
  text("move the mouse near them · click to scare them", 10, 20);
}

function mousePressed() {
  let target = { x: mouseX, y: mouseY };
  for (let c of creatures) {
    // we don't want our code to depend on the mouse position
    if (dist(c.x, c.y, target.x, target.y) < 150) {
      c.state = STATES.fleeing;
    }
  }
}

class Creature {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.state = STATES.wandering;
  }

  update(target) {
    let d = dist(this.x, this.y, target.x, target.y);
    switch (this.state) {
      // wandering
      case STATES.wandering:
        this.x += random(-2, 2);
        this.y += random(-2, 2);
        if (d < 100) {
          //switch to chasing state
          this.state = STATES.chasing;
        }
        break;

      // chasing
      case STATES.chasing:
        if (this.type === "brave") {
          this.x = lerp(this.x, target.x, 0.05);
          this.y = lerp(this.y, target.y, 0.05);
        } else if (this.type === "timid") {
          this.x = lerp(this.x, target.x, 0.015);
          this.y = lerp(this.y, target.y, 0.015);
        }
        if (d > 150) {
          this.state = STATES.wandering;
        }

        break;
      // fleeing
      case STATES.fleeing:
        let angle = atan2(this.y - target.y, this.x - target.x);
        if (this.type === "brave") {
          this.x += cos(angle) * 2;
          this.y += sin(angle) * 2;
        } else if (this.type === "timid") {
          this.x += cos(angle) * 5;
          this.y += sin(angle) * 5;
        }
        if (d > 200) {
          this.state = STATES.wandering;
        }
        break;
    }
  }

  show(target) {
    stroke(0);
    strokeWeight(1);
    if (this.state === STATES.fleeing) {
      fill(255, 90, 90);
    } else if (this.type === "brave") {
      fill(255, 200, 0);
    } else if (this.type === "timid") {
      fill(140, 190, 255);
    }
    circle(this.x, this.y, 30);

    // the eye looks at the mouse
    let angle = atan2(target.y - this.y, target.x - this.x);
    fill(255);
    circle(this.x + cos(angle) * 6, this.y + sin(angle) * 6, 12);
    fill(0);
    circle(this.x + cos(angle) * 8, this.y + sin(angle) * 8, 5);

    //   // stop fleeing once we're far enough away
    //   if (
    //     this.state === STATES.fleeing &&
    //     dist(this.x, this.y, target.x, target.y) > 200
    //   ) {
    //     this.state === STATES.wandering;
    //   }
  }
}
