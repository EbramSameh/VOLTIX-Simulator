/* VOLTIX teaching guide — a lightweight presenter workflow for live robotics sessions. */
(() => {
  'use strict';
  const topics = {
    basics: {
      name: 'Robotics basics',
      intro: 'A robot combines inputs, processing and outputs. The controller reads sensors, makes decisions in code, and controls actuators.',
      steps: [
        ['Start with the controller', 'Choose the board students will use. Explain that it is the brain of the circuit: it reads inputs and controls outputs.', 'Point to the selected board in the workspace.'],
        ['Add an input', 'Inputs give the controller information about the environment. Examples include ultrasonic, light, temperature and push-button sensors.', 'Open the component library and add a sensor.'],
        ['Connect the circuit', 'Every component needs the correct signal connection and a suitable power and ground connection. A wire only works when it joins the intended pins.', 'Connect the sensor pins to the board.'],
        ['Explain the code', 'setup() runs once to configure the system. loop() repeats the main task, such as reading a sensor and deciding what to do.', 'Open the Code tab and identify setup() and loop().'],
        ['Run and observe', 'Run the simulation and compare the code with the component response. Change one input at a time so students can see cause and effect.', 'Press Run, then inspect Serial or Measurements.']
      ]
    },
    ultrasonic: {
      name: 'Ultrasonic sensor',
      intro: 'An ultrasonic sensor estimates distance by sending a sound pulse and measuring how long the echo takes to return.',
      steps: [
        ['Meet the sensor', 'The common HC-SR04 has four pins: VCC, TRIG, ECHO and GND. TRIG starts a measurement; ECHO reports the pulse duration.', 'Add an ultrasonic sensor from the component library.'],
        ['Understand the signal', 'The controller sends a short trigger pulse. The sensor then produces an echo pulse whose duration changes with the distance to the object.', 'Point out TRIG and ECHO on the sensor.'],
        ['Wire it correctly', 'Connect VCC to the correct supply, GND to common ground, TRIG to a digital output and ECHO to a suitable digital input. Check board voltage compatibility before real hardware use.', 'Connect the sensor pins to the board.'],
        ['Read the code', 'The code starts the trigger pulse, measures the echo duration with pulseIn(), then converts time into distance. The speed of sound is about 0.034 cm per microsecond; dividing by two accounts for the outgoing and returning trip.', 'Open the Code tab and find the trigger, echo and distance calculation.'],
        ['Test different distances', 'Run the simulation and change the object distance. Ask students to predict whether the measured echo time will increase or decrease.', 'Run the circuit and watch the sensor response or Serial output.']
      ]
    },
    led: {
      name: 'LED and resistor',
      intro: 'An LED is a polarity-sensitive output component. A series resistor limits current and helps protect the LED and controller pin.',
      steps: [
        ['Identify the LED pins', 'The anode is the positive side and the cathode is the negative side. The LED only conducts in the forward direction.', 'Add an LED and a resistor.'],
        ['Why use a resistor?', 'The resistor limits current. Without suitable current limiting, the LED or controller output may be damaged on real hardware.', 'Select the resistor and inspect its value.'],
        ['Build the path', 'Connect the output pin through the resistor and LED to ground, observing LED polarity. The resistor can be placed on either side of the LED in the same series path.', 'Wire the LED circuit on the workspace.'],
        ['Explain digital output', 'A digital output can be set HIGH or LOW. HIGH applies the board logic voltage; LOW sets the output near ground.', 'Open Code and locate pinMode() and digitalWrite().'],
        ['Run a blink test', 'A repeating HIGH and LOW pattern makes the LED turn on and off. The delay controls how long each state lasts.', 'Run the sketch and observe the LED.']
      ]
    },
    motor: {
      name: 'DC motor control',
      intro: 'A controller usually drives a DC motor through a motor driver. The driver handles motor current and can control direction and speed.',
      steps: [
        ['Understand the motor', 'A DC motor converts electrical energy into rotation. Its direction depends on the polarity across its terminals.', 'Add a DC motor and a compatible driver.'],
        ['Why a driver is needed', 'A microcontroller pin cannot normally supply the current a motor needs. A driver acts as the interface between low-power control signals and the motor supply.', 'Identify the driver logic pins and motor outputs.'],
        ['Connect power and ground', 'Use a suitable motor supply and connect grounds as required by the driver design. Keep motor power within the ratings of the driver and motor.', 'Connect the controller, driver and motor.'],
        ['Control direction', 'An H-bridge changes the polarity across the motor terminals. Different input combinations select forward, reverse or stop.', 'Open Code and locate the direction-control pins.'],
        ['Test the movement', 'Run the simulation and change the direction inputs. Explain how the controller sends a small logic signal while the driver handles the motor output.', 'Run the circuit and observe the motor response.']
      ]
    }
  };
  const $ = (s, root=document) => root.querySelector(s);
  let topic = 'basics', step = 0, open = false;
  function mount() {
    const bar = $('.vx-run-controls');
    const canvas = $('#cvw');
    if (!bar || !canvas || $('#vx-teach-toggle')) return;
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.id = 'vx-teach-toggle';
    toggle.textContent = 'Teach';
    toggle.setAttribute('aria-expanded', 'false');
    bar.insertBefore(toggle, bar.firstChild);
    const panel = document.createElement('section');
    panel.id = 'vx-teaching-guide';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Robotics teaching guide');
    panel.innerHTML = `
      <header class="vx-teach-head">
        <div><span class="vx-teach-kicker">PRESENTER MODE</span><strong>Teaching guide</strong></div>
        <button type="button" class="vx-teach-close" aria-label="Close teaching guide">×</button>
      </header>
      <label class="vx-teach-topic-label" for="vx-teach-topic">Session topic</label>
      <select id="vx-teach-topic">
        <option value="basics">Robotics basics</option>
        <option value="ultrasonic">Ultrasonic sensor</option>
        <option value="led">LED and resistor</option>
        <option value="motor">DC motor control</option>
      </select>
      <div class="vx-teach-progress"><span id="vx-teach-progress-fill"></span></div>
      <div class="vx-teach-step-line"><span id="vx-teach-step-count"></span><span id="vx-teach-step-name"></span></div>
      <p id="vx-teach-explanation"></p>
      <div class="vx-teach-task"><b>Demonstrate</b><span id="vx-teach-task"></span></div>
      <footer class="vx-teach-actions">
        <button type="button" id="vx-teach-prev">Previous</button>
        <button type="button" id="vx-teach-next">Next step</button>
      </footer>
    `;
    canvas.appendChild(panel);
    const topicSelect = $('#vx-teach-topic', panel);
    function render() {
      const lesson = topics[topic], current = lesson.steps[step];
      $('#vx-teach-step-count', panel).textContent = `STEP ${step + 1} / ${lesson.steps.length}`;
      $('#vx-teach-step-name', panel).textContent = current[0];
      $('#vx-teach-explanation', panel).textContent = step === 0 ? lesson.intro + ' ' + current[1] : current[1];
      $('#vx-teach-task', panel).textContent = current[2];
      $('#vx-teach-progress-fill', panel).style.width = `${((step + 1) / lesson.steps.length) * 100}%`;
      $('#vx-teach-prev', panel).disabled = step === 0;
      $('#vx-teach-next', panel).textContent = step === lesson.steps.length - 1 ? 'Restart lesson' : 'Next step';
    }
    function show(value) {
      open = value;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.classList.toggle('is-active', open);
      toggle.textContent = open ? 'Teaching on' : 'Teach';
    }
    toggle.addEventListener('click', () => { show(!open); if (open) render(); });
    $('.vx-teach-close', panel).addEventListener('click', () => show(false));
    topicSelect.addEventListener('change', () => { topic = topicSelect.value; step = 0; render(); });
    $('#vx-teach-prev', panel).addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
    $('#vx-teach-next', panel).addEventListener('click', () => { step = step === topics[topic].steps.length - 1 ? 0 : step + 1; render(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && open) show(false);
    });
    document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => {
      if (button.dataset.go !== 'sim') show(false);
    }));
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
