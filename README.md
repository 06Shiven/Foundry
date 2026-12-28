# Foundry — billet production and autonomous warehouse simulation
 
![Live ladder logic](docs/Ladder.png)

[Standalone build](dist/Foundry.html) · [Conveyor stages](docs/Conveyor.png) · [Benchmark data](shifts.csv)

Open index.html in a desktop browser. No install, network or server required.
The standalone Foundry.html has identical code bundled inline. To regenerate it run
`python3 build.py` from this directory. Output goes to dist.
Run `node test.js` and `node controls.test.js` with Node 22+ for the engine
and controller checks. The second test uses simulated DOM objects and does not
check visual layout. All data is synthetic. No PLC or physical plant is connected.

## Live experiment

Pause and hold the robot, then resume at 10x. The line stops after four waiting
billets. Release the robot to restart flow. Compare this to injecting a drive trip,
which stops production but allows the robot to keep delivering. Select Manual
and Finish cycle to complete the current billet. A simulated emergency stop
requires release and a separate resume. Restart discards in-memory history.
Download telemetry and events before restarting or closing the page.

Tap a white or teal aisle tile to add an obstruction. The orange robot replans
immediately. Dark racks are fixed. D is pickup. A, B and C are storage bays.
Block the three tiles next to D to isolate the dock. Clear blocks to recover.

## Model and limits

model.js advances the plant by 250 ms per tick. At 100% feed a single billet
takes 80 ticks. Inspection uses a seeded linear congruential generator (seed 42)
and a 6% rejection probability. Temperature follows a synthetic first-order lag.
Each accepted billet enters a FIFO queue and receives a round-robin destination.
A* uses Manhattan distance and four-way unit-cost moves on a 15 by 9 grid.
One robot moves at 2 m/s, spending 0.5 s per pickup or drop. It can carry one
billet. Tests check accepted = queued + carried + stored on each simulated tick.
No acceleration, localization error, fleet coordination or storage capacity limit
is modeled. Faults share a line interlock. No actual camera inferencing or
equipment safety functions are implemented. The application is an educational
digital twin prototype, not a validated plant replica or industrial controller.

ui.js runs the dashboard starting 105 simulated seconds into a shift. Tab
throttling can slow the simulation relative to wall time. OEE is ideal seconds
per accepted billet times accepted count divided by elapsed simulation seconds.
At shift boundaries unfinished billets do not count. Travel includes empty returns.

## Benchmark

Run comparison starts four fresh eight-hour scenarios from tick zero. It may
briefly pause the live display. Compare its CSV to shifts.csv. Aisle 67 denotes
zero-based row-major cell 67, the centre tile. Closing it increased travel by
7308 m but left output unchanged in this seeded run. Blocking all dock exits
for 600 s caused 519 s of line idle time because the robot and buffer held work.
A 600 s drive trip caused 600 s of idle time. These results describe only the model.

## Browser regression checks
After building, run node browser.test.cjs from this folder with Playwright
available and CHROMIUM set to your Chromium executable. Checks include billet
count, saw travel, dock clearance, responsive layouts, controls and CSV downloads.
Screenshots are written to /tmp. The browser dependency is for tests only.

## Live ladder monitor
Select Ladder logic at the top of the dashboard. Green indicates continuity
from the left rail. A slash means the contact passes when its raw bit is zero.
The parallel Auto and Cycle branches allow either run request. Cycle is the
manual finish-cycle command. Full means four queued billets. NextCell indicates
a remaining route step. Pause freezes the simulation clock, so enabled outputs
can remain ON. This read-only diagram mirrors the simulator and cannot program
a PLC. Try injecting a fault and observing LineRun drop while RobotEnable stays on.
