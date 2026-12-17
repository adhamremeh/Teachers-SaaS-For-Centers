/** Physics (English): 2nd and 3rd Secondary. YouTube IDs verified (oEmbed 200). PDF text is ASCII. */
const { mcq, tf, complete, essay, mq, mqTf, wikiEn } = require("./helpers");

const COURSES = [
  {
    level: "2nd Secondary",
    name: "Physics: Waves, Sound & Light",
    description: "Wave motion, the wave equation, sound, and the reflection and refraction of light for 2nd Secondary.",
    lessons: [
      {
        name: "Introduction to Waves", types: ["summary", "video", "image", "link"],
        summary: "A wave carries energy from one place to another without carrying matter. In a transverse wave the particles vibrate at right angles to the direction of travel; in a longitudinal wave they vibrate along it.",
        video: "Laa3HfTr2CE", image: "Transverse and longitudinal waves", link: [wikiEn("Wave"), "Wave (Wikipedia)"],
        mini: [mq("q1", "mcq", "Sound in air is a:", ["Transverse wave", "Longitudinal wave", "Electromagnetic wave", "Standing wave only"], "Longitudinal wave"), mqTf("q2", "A wave transfers energy but not matter.", "True")],
      },
      {
        name: "Frequency, Wavelength and Wave Speed", types: ["richText", "file", "audio"],
        notes: "The wave equation is v = f x lambda. Frequency f is measured in hertz (Hz), wavelength lambda in metres. The period T = 1/f is the time of one full vibration.",
        problems: ["A wave has f = 50 Hz and lambda = 2 m. Find v.", "Sound travels at 340 m/s. Find lambda for f = 680 Hz.", "Find the period of a wave with f = 25 Hz."],
        mini: [mq("q1", "mcq", "If f = 10 Hz and lambda = 3 m, then v =", ["30 m/s", "13 m/s", "0.3 m/s", "3.3 m/s"], "30 m/s"), mqTf("q2", "Period and frequency are reciprocals of each other.", "True")],
      },
      {
        name: "Refraction of Light", types: ["summary", "video", "image", "link"],
        summary: "Light bends when it passes between media of different optical density. Snell's law: n1 sin(theta1) = n2 sin(theta2). Light bends towards the normal when it enters a denser medium.",
        video: "qHzuhzk2eaY", image: "Refraction at a boundary", link: [wikiEn("Refraction"), "Refraction (Wikipedia)"],
        mini: [mqTf("q1", "Light bends away from the normal when it enters glass from air.", "False")],
      },
      {
        name: "Total Internal Reflection", types: ["richText", "file", "image", "link"], hidden: true,
        notes: "When light travels from a denser to a less dense medium and the angle of incidence exceeds the critical angle, all the light is reflected. sin(critical angle) = n2 / n1. Optical fibres use this effect.",
        problems: ["Find the critical angle for glass (n = 1.5) to air.", "Why does a diamond sparkle?", "Name two uses of optical fibres."],
        image: "Optical fibre", link: [wikiEn("Total_internal_reflection"), "Total internal reflection (Wikipedia)"],
        mini: [],
      },
    ],
    bank: [
      mcq("The unit of frequency is:", ["Hertz", "Metre", "Second", "Newton"], "Hertz"),
      mcq("A wave has v = 340 m/s and f = 170 Hz. Its wavelength is:", ["2 m", "0.5 m", "510 m", "170 m"], "2 m"),
      mcq("When light enters water from air it:", ["Bends towards the normal", "Bends away from the normal", "Does not bend", "Is fully reflected"], "Bends towards the normal"),
      tf("Sound can travel through a vacuum.", "False"),
      tf("Light travels faster in air than in glass.", "True"),
      tf("Total internal reflection can happen when light goes from air into water.", "False"),
      complete("The wave equation is v = f x ____.", "lambda", "T"),
      complete("The refractive index of a vacuum equals ____.", "1", "0"),
      essay("Compare transverse and longitudinal waves, with one example of each.", "In a transverse wave the particles vibrate at right angles to the direction of travel, like light or waves on a string. In a longitudinal wave they vibrate along it, like sound in air."),
      essay("Explain the conditions needed for total internal reflection.", "Light must travel from a denser to a less dense medium, and the angle of incidence must be larger than the critical angle."),
    ],
  },
  {
    level: "3rd Secondary",
    name: "Physics: Electric Current & Electromagnetism",
    description: "Ohm's law, circuits, the magnetic effect of current and electromagnetic induction for 3rd Secondary.",
    lessons: [
      {
        name: "Electric Current and Ohm's Law", types: ["summary", "video", "image", "file"],
        summary: "Current I is the rate of flow of charge, I = Q / t, measured in amperes. Ohm's law: at constant temperature, V = I x R.",
        video: "27AzHe5Qpj4", image: "V = I x R",
        problems: ["A 12 V battery drives 3 A through a resistor. Find R.", "Find I when V = 9 V and R = 4.5 ohm.", "A charge of 30 C flows in 10 s. Find I."],
        mini: [mq("q1", "mcq", "V = 6 V and R = 3 ohm, so I =", ["2 A", "18 A", "0.5 A", "9 A"], "2 A"), mqTf("q2", "The unit of resistance is the ohm.", "True")],
      },
      {
        name: "Resistors in Series and Parallel", types: ["richText", "file", "audio", "link"],
        notes: "In series: R = R1 + R2 + ..., and the same current flows through each resistor. In parallel: 1/R = 1/R1 + 1/R2 + ..., and each branch has the same voltage.",
        problems: ["Find the total resistance of 4 ohm and 6 ohm in series.", "Find the total resistance of 6 ohm and 3 ohm in parallel.", "Three 9 ohm resistors are in parallel. Find R."],
        link: [wikiEn("Series_and_parallel_circuits"), "Series and parallel circuits (Wikipedia)"],
        mini: [mq("q1", "mcq", "Two 10 ohm resistors in parallel give:", ["5 ohm", "20 ohm", "10 ohm", "100 ohm"], "5 ohm")],
      },
      {
        name: "Magnetic Field of a Current", types: ["summary", "image", "link", "audio"],
        summary: "A current-carrying wire produces a magnetic field in circles around it. The right-hand rule gives its direction. A coil (solenoid) gives a field like a bar magnet.",
        image: "Field around a straight wire", link: [wikiEn("Magnetic_field"), "Magnetic field (Wikipedia)"],
        mini: [mqTf("q1", "A solenoid carrying current behaves like a bar magnet.", "True")],
      },
      {
        name: "Electromagnetic Induction", types: ["richText", "video", "file", "link"],
        notes: "A changing magnetic flux through a coil induces an emf. Faraday's law: emf = -N x (change in flux) / (change in time). Lenz's law: the induced current opposes the change that causes it.",
        video: "MHRBjGCgb4U", link: [wikiEn("Electromagnetic_induction"), "Electromagnetic induction (Wikipedia)"],
        problems: ["A 200-turn coil sees its flux change by 0.03 Wb in 0.1 s. Find the emf.", "State Lenz's law.", "Name a device that uses electromagnetic induction."],
        mini: [mq("q1", "mcq", "The induced emf increases when the number of turns:", ["Increases", "Decreases", "Stays the same", "Is zero"], "Increases")],
      },
    ],
    bank: [
      mcq("The unit of electric current is:", ["Ampere", "Volt", "Ohm", "Watt"], "Ampere"),
      mcq("Resistors of 2 ohm and 3 ohm in series give:", ["5 ohm", "1.2 ohm", "6 ohm", "1 ohm"], "5 ohm"),
      mcq("Faraday's law relates the induced emf to the rate of change of:", ["Magnetic flux", "Resistance", "Temperature", "Mass"], "Magnetic flux"),
      tf("In a parallel circuit, every branch has the same voltage.", "True"),
      tf("Ohm's law holds even when the temperature of the conductor changes a lot.", "False"),
      tf("The induced current always helps the change that produces it.", "False"),
      complete("V = I x ____.", "R", "Q"),
      complete("The unit of magnetic flux is the ____.", "weber", "tesla"),
      essay("Explain why household devices are connected in parallel, not in series.", "In parallel each device gets the full mains voltage and works on its own, so switching one off or a fault in one does not stop the others."),
      essay("Describe how an electric generator produces current.", "A coil turns in a magnetic field, so the flux through it keeps changing. By Faraday's law this changing flux induces an emf and a current in the coil."),
    ],
  },
];

module.exports = { COURSES };
