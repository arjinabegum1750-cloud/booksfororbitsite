// Chapter 8 for Orbit, made automatically by BooksForOrbit Auto with Gemini from this folder's page photos.
// Check the questions against the book, then paste this object into the chapters array of the course file in orbit-firebase (https://github.com/aminulislamsikandar-lang/orbit-firebase).
{
  no: 8, title: "গতি", kind: "অধ্যায়-8",
  words: [
    ["গতি", "motion"],
    ["স্থিতিশীল", "at rest / stationary"],
    ["গতিশীল", "moving / in motion"],
    ["সৰণ", "displacement"],
    ["দূৰত্ব", "distance"],
    ["দ্ৰুতি", "speed"],
    ["বেগ", "velocity"],
    ["গড় দ্ৰুতি", "average speed"],
    ["গড় বেগ", "average velocity"],
    ["ত্বৰণ", "acceleration"],
    ["ঋণাত্মক ত্বৰণ", "negative acceleration / retardation"],
    ["মন্দন", "retardation / deceleration"],
    ["সুষম গতি", "uniform motion"],
    ["বিষম গতি", "non-uniform motion"],
    ["সুষম ত্বৰণ", "uniform acceleration"],
    ["বিষম ত্বৰণ", "non-uniform acceleration"],
    ["অ'ড'মিটাৰ", "odometer"],
    ["প্ৰাৰম্ভিক বেগ", "initial velocity"],
    ["অন্তিম বেগ", "final velocity"],
    ["উলম্বভাৱে", "vertically"],
    ["দূৰত্ব-সময় লেখ", "distance-time graph"],
    ["বেগ-সময় লেখ", "velocity-time graph"],
    ["বৃত্তীয় গতি", "circular motion"],
    ["সুষম বৃত্তীয় গতি", "uniform circular motion"]
  ],
  context: `Chapter 8: গতি (Motion)

1. Describing Motion:
- An object is in motion when its position changes with time relative to a reference point (origin).
- Distance (দূৰত্ব): The actual length of the path traveled by a moving object. It is a scalar quantity and cannot be zero or negative for a moving object.
- Displacement (সৰণ): The shortest straight-line distance measured from the initial position to the final position of an object. It is a vector quantity (has both magnitude and direction). Displacement can be positive, negative, or zero (e.g., when the object returns to its initial starting point).
- Magnitude of displacement can never exceed the distance traveled (Displacement <= Distance).

2. Types of Motion:
- Uniform Motion (সুষম গতি): When an object covers equal distances in equal intervals of time.
- Non-uniform Motion (বিষম গতি): When an object covers unequal distances in equal intervals of time.

3. Rate of Motion:
- Speed (দ্ৰুতি): Distance traveled per unit time. Speed = Distance / Time (v = s/t). SI unit is m s⁻¹ (or m/s). It is a scalar quantity.
- Average Speed (গড় দ্ৰুতি): Total distance traveled divided by total time taken.
  v_av = Total distance / Total time.
- Velocity (বেগ): Speed in a specified direction, or rate of displacement. Velocity = Displacement / Time. It is a vector quantity. SI unit is m s⁻¹.
- Average Velocity (গড় বেগ): For uniformly changing velocity, Average velocity = (Initial velocity + Final velocity) / 2, i.e., v_av = (u + v) / 2. If an object moves along a straight line in a fixed direction without reversing, average speed equals average velocity.
- Odometer (অ'ড'মিটাৰ): An instrument used in automobiles to measure the distance traveled.

4. Rate of Change of Velocity:
- Acceleration (ত্বৰণ): Rate of change of velocity with time. a = (v - u) / t, where u is initial velocity, v is final velocity, and t is time taken. SI unit is m s⁻².
- Acceleration is positive when in the direction of velocity (velocity increases) and negative (retardation/mandon) when opposite to the direction of velocity (velocity decreases).
- Uniform acceleration (সুষম ত্বৰণ): Velocity changes by equal amounts in equal intervals of time (e.g., a freely falling stone).
- Non-uniform acceleration (বিষম ত্বৰণ): Velocity changes at a non-uniform rate.

5. Graphical Representation of Motion:
- Distance-Time Graph (দূৰত্ব-সময় লেখ):
  - Straight line sloping upwards represents uniform motion.
  - Curved line represents non-uniform motion.
  - Line parallel to the time axis indicates that the object is stationary (at rest).
  - The slope of the distance-time graph gives the speed.
- Velocity-Time Graph (বেগ-সময় লেখ):
  - Line parallel to the time axis indicates uniform velocity (zero acceleration).
  - Straight line with a slope indicates uniform acceleration.
  - Slope of the velocity-time graph gives the acceleration.
  - The area enclosed under the velocity-time graph represents the distance (or displacement) traveled.

6. Equations of Motion for Uniform Acceleration:
  (1) v = u + at (Velocity-time relation)
  (2) s = ut + 1/2 at² (Position-time relation)
  (3) 2as = v² - u² (Position-velocity relation)

7. Uniform Circular Motion (সুষম বৃত্তীয় গতি):
- When an object moves in a circular path with constant speed, its direction changes continuously at every point, making its velocity change continuously. Hence, uniform circular motion is an accelerated motion.
- Speed of circular motion of radius r in time t: v = (2πr) / t.`,
  sections: [
    { title: "প্ৰশ্নাৱলী", questions: [
      { id: "ch8-1", no: 1, label: "1.", text: "বস্তুটোৱে এক নিৰ্দিষ্ট দূৰত্ব অতিক্ৰম কৰিলে। ইয়াৰ সৰণ 'শূন্য' হ'ব পাৰেনে? যদি পাৰে, তেন্তে তোমাৰ উত্তৰৰ সমৰ্থনত উদাহৰণ এটা দিয়া।" },
      { id: "ch8-2", no: 2, label: "2.", text: "খেতিয়ক এজনে 10 m বাহুৰ বৰ্গাকৃতি পথাৰ এখনৰ সীমাৰে 40 ছেকেণ্ডত ভ্ৰমণ সম্পূৰ্ণ কৰে। 2 মিনিট 20 ছেকেণ্ড সময় অতিবাহিত হোৱাৰ পিছত প্ৰাৰম্ভিক অৱস্থানৰ পৰা তেওঁৰ সৰণৰ মান কিমান হ'ব?" },
      { id: "ch8-3", no: 3, label: "3.", text: "সৰণৰ ক্ষেত্ৰত তলৰ কোনটো সত্য?", parts: ["(a) ই শূন্য হ'ব নোৱাৰে।", "(b) ইয়াৰ মান বস্তুটোৱে অতিক্ৰম কৰা দূৰত্বতকৈ বেছি।"] }
    ] },
    { title: "প্ৰশ্নাৱলী", questions: [
      { id: "ch8-s2-1", no: 1, label: "1.", text: "দ্ৰুতি আৰু বেগৰ পাৰ্থক্য লিখা?" },
      { id: "ch8-s2-2", no: 2, label: "2.", text: "কি চৰ্ত বা কি কি চৰ্ত সাপেক্ষে বস্তুৰ গড় বেগৰ মান তাৰ গড় দ্ৰুতিৰ সমান হয়?" },
      { id: "ch8-s2-3", no: 3, label: "3.", text: "মটৰগাড়ীৰ অ'ড'মিটাৰে (odometer) কি জোখে?" },
      { id: "ch8-s2-4", no: 4, label: "4.", text: "সুষমভাৱে গতিশীল বস্তু এটাৰ গতিপথ কেনেকুৱা?" },
      { id: "ch8-s2-5", no: 5, label: "5.", text: "পৰীক্ষা এটাৰ সময়ত মহাকাশযান এখনৰ পৰা প্ৰেৰিত সংকেত এটা 5 মিনিটত ভূমিত্থিত ষ্টেচনত সংগৃহীত হ'ল। ভূমিত্থিত ষ্টেচনৰ পৰা মহাকাশযানখনৰ দূৰত্ব কিমান হ'ব? সংকেতটোৱে পোহৰৰ দ্ৰুতিৰে অৰ্থাৎ 3 × 10⁸ m s⁻¹ দ্ৰুতিৰে গতি কৰে।" }
    ] },
    { title: "প্ৰশ্নাৱলী", questions: [
      { id: "ch8-s3-1", no: 1, label: "1.", text: "তুমি কেতিয়া বস্তু এটাৰ (i) সুষম ত্বৰণ (ii) বিষম ত্বৰণ হোৱা বুলি ক'বা?" },
      { id: "ch8-s3-2", no: 2, label: "2.", text: "বাছ এখনৰ দ্ৰুতি 5 ছেকেণ্ডত 80 km h⁻¹ ৰ পৰা 60 km h⁻¹ লৈ হ্ৰাস পালে। বাছখনৰ ত্বৰণ নিৰ্ণয় কৰা।" },
      { id: "ch8-s3-3", no: 3, label: "3.", text: "ৰে'লগাড়ী এখনে ষ্টেচন এটাৰ পৰা যাত্ৰা আৰম্ভ কৰি সুষম ত্বৰণেৰে 10 মিনিটত তাৰ দ্ৰুতি 40 km h⁻¹ লৈ বৃদ্ধি কৰিলে। ইয়াৰ ত্বৰণ নিৰ্ণয় কৰা।" }
    ] },
    { title: "প্ৰশ্নাৱলী", questions: [
      { id: "ch8-s4-1", no: 1, label: "1.", text: "বস্তুৰ সুষম আৰু বিষম গতিৰ ক্ষেত্ৰত দূৰত্ব-সময় লেখৰ প্ৰকৃতি কেনেকুৱা হয়?" },
      { id: "ch8-s4-2", no: 2, label: "2.", text: "বস্তু এটাৰ দূৰত্ব-সময় লেখ সময় অক্ষৰ সমান্তৰাল এডাল সৰল ৰেখা। বস্তুটোৰ গতিৰ বিষয়ে তুমি কি মন্তব্য কৰিবা?" },
      { id: "ch8-s4-3", no: 3, label: "3.", text: "বস্তু এটাৰ দ্ৰুতি-সময় লেখ সময় অক্ষৰ সমান্তৰাল এডাল সৰলৰেখা। বস্তুটোৰ গতিৰ বিষয়ে তুমি কি মন্তব্য কৰিবা?" },
      { id: "ch8-s4-4", no: 4, label: "4.", text: "বেগ-সময় লেখ এডালৰ তলৰ অংশই আৱৰি থকা কালিৰ জোখে, নিৰ্দেশ কৰা ৰাশিটো কি?" }
    ] },
    { title: "প্ৰশ্নাৱলী", questions: [
      { id: "ch8-s5-1", no: 1, label: "1.", text: "এখন বাছ ৰৈ থকা অৱস্থাৰ পৰা গতি আৰম্ভ কৰি 0.1 m s⁻² ত্বৰণেৰে 2 মিনিট সময় গতি কৰিলে।", parts: ["(a) গাড়ীখনে লাভ কৰা দ্ৰুতি আৰু", "(b) অতিক্ৰম কৰা দূৰত্ব উলিওৱা।"] },
      { id: "ch8-s5-2", no: 2, label: "2.", text: "ৰে'লগাড়ী এখন 90 km h⁻¹ দ্ৰুতিৰে গতিশীল অৱস্থাত আছে। - 0.5 m s⁻² সুষম ত্বৰণ সৃষ্টি হোৱাকৈ গাড়ীখনত ব্ৰেক প্ৰয়োগ কৰা হ'ল। ৰে'লগাড়ীখন ৰোৱাৰ আগলৈকে কিমানদূৰ আগবাঢ়ি গ'ল?" },
      { id: "ch8-s5-3", no: 3, label: "3.", text: "হেলনীয়া সমতল এখনেদি গতি কৰা ট্রলী এখনৰ ত্বৰণ 2 cm s⁻²। আৰম্ভণিৰ পৰা 3 ছেকেণ্ডৰ পিছত ইয়াৰ বেগ কিমান হ'ব?" },
      { id: "ch8-s5-4", no: 4, label: "4.", text: "বেগৰ প্ৰতিযোগিতাত ভাগ লোৱা গাড়ী এখনৰ সুষম ত্বৰণৰ মান 4 ms⁻²। আৰম্ভণিৰ পৰা 10 ছেকেণ্ডৰ পিছত ই কিমান দূৰত্ব অতিক্ৰম কৰিব?" },
      { id: "ch8-s5-5", no: 5, label: "5.", text: "শিল এটা 5 m s⁻¹ বেগেৰে উলম্বভাৱে ওপৰলৈ দলিওৱা হৈছে। যদি শিলটোৰ গতিৰ সময়ত ত্বৰণ তললৈ 10 m s⁻² হয়, তেন্তে শিলগুটিটো কিমান উচ্চতালৈ উঠিব আৰু সেই উচ্চতালৈ উঠিবলৈ সি কিমান সময় ল'ব?" }
    ] },
    { title: "অনুশীলনী", questions: [
      { id: "ch8-s6-1", no: 1, label: "1.", text: "এজন দৌৰবিদ 200 মিটাৰ ব্যাসৰ বৃত্তাকাৰ পথ এটাৰে 40 ছেকেণ্ড সময়ত এপাক সম্পূৰ্ণ কৰিলে। 2 মিনিট 20 ছেকেণ্ডৰ অন্তত তেওঁ অতিক্ৰম কৰা দূৰত্ব আৰু সৰণ কিমান হ'ব?" },
      { id: "ch8-s6-2", no: 2, label: "2.", text: "300 মিটাৰ দৈৰ্ঘ্যৰ পোন পথ এটাৰ এটা মূৰ A ৰ পৰা দৌৰি 2 মিনিট 30 ছেকেণ্ড যোৱাৰ অন্তত মূৰ B ত উপনীত হ'ল আৰু তাৰ পৰৱৰ্তী 1 মিনিটত C বিন্দুলৈ 100m উভতি আহিল।", parts: ["(a) A ৰ পৰা B লৈ আৰু", "(b) A ৰ পৰা C লৈ জোছেফৰ দৌৰৰ গড় দ্ৰুতি আৰু বেগ নিৰ্ণয় কৰা।"] },
      { id: "ch8-s6-3", no: 3, label: "3.", text: "আব্দুলে স্কুললৈ গাড়ী চলাই যাওঁতে তাৰ গতিৰ গড় দ্ৰুতি 20 km h⁻¹ বুলি গণনা কৰিলে আৰু একে পথেৰে উভতি আহোতে ভিৰ কম হোৱাৰ বাবে তাৰ গড় দ্ৰুতি 30 km h⁻¹ হ'ল। সম্পূৰ্ণ যাত্ৰাটোত আব্দুলৰ গড় দ্ৰুতি কিমান?" },
      { id: "ch8-s6-4", no: 4, label: "4.", text: "হ্ৰদ এটাত ইঞ্জিনচালিত নাও এখন স্থিতিশীল অৱস্থাৰ পৰা 3.0 ms⁻² স্থিৰ হাৰত সৰল ৰেখা এডালেৰে 8.0 ছে.ৰ বাবে ত্বৰিত হ'ল। এই সময়ত নাওখনে কিমান দূৰ অতিক্ৰম কৰিলে?" },
      { id: "ch8-s6-5", no: 5, label: "5.", text: "52 km h⁻¹ ত গৈ থকা গাড়ী এখনৰ চালকে ব্ৰেক প্ৰয়োগ কৰিলে আৰু বিপৰীত দিশাত সুষমভাৱে ত্বৰিত হ'ল। গাড়ীখন 5 ছেকেণ্ডত ৰৈ গ'ল। আন এখন গাড়ীৰ চালকে 3 km h⁻¹ ত গৈ থকা অৱস্থাত লাহে লাহে ব্ৰেক প্ৰয়োগ কৰিলে আৰু 10 ছেকেণ্ডত ৰৈ গ'ল। একেখন লেখ-কাগজত দুয়োখন গাড়ীৰ দ্ৰুতি বনাম সময় লেখ অংকন কৰা। ব্ৰেক প্ৰয়োগৰ পিছত কোনখন গাড়ী অধিক দূৰলৈ গ'ল?" },
      { id: "ch8-s6-6", no: 6, label: "6.", text: "8.11 চিত্ৰত A, B আৰু C তিনিটা বস্তুৰ দূৰত্ব-সময় লেখ দেখুৱা হৈছে। লেখকেইটা অধ্যয়ন কৰি তলৰ প্ৰশ্নবোৰৰ উত্তৰ দিয়া ঃ", parts: ["(a) তিনিটাৰ ভিতৰত আটাইতকৈ বেগী কোন?", "(b) কেতিয়াবা তিনিওটাই পথৰ কোনো বিন্দুত একেলগ হৈছিলনে?", "(c) Aক Bএ পিছ পেলোৱাৰ মুহূৰ্তত C কিমান দূৰলৈ গৈছিল?", "(d) Cক পিছ পেলোৱাৰ মুহূৰ্তত B কিমান দূৰলৈ গৈছিল?"] },
      { id: "ch8-s6-7", no: 7, label: "7.", text: "20 মি. উচ্চতাৰ পৰা বল এটা লাহেকৈ পেলাই দিয়া হ'ল। ইয়াৰ বেগ 10 ms⁻² সুষম হাৰত বাঢ়িলে ই কিমান বেগেৰে ভূমিত পৰিব? কিমান সময়ৰ পিছত ই ভূমিত পৰিব?" },
      { id: "ch8-s6-8", no: 8, label: "8.", text: "8.12 চিত্ৰত গাড়ী এখনৰ দ্ৰুতি-সময় লেখ দেখুৱা হৈছে।", parts: ["(a) প্ৰথম 4 ছেকেণ্ডত গাড়ীখন কিমান দূৰলৈ যাব নিৰ্ণয় কৰা। এইখিনি সময়ত গাড়ীখনে অতিক্ৰম কৰা দূৰত্ব বুজোৱা লেখৰ অঞ্চলটোত ৰং দিয়া।", "(b) লেখৰ কোনটো অংশই গাড়ীখনৰ সুষম গতি নিৰ্দেশ কৰিছে?"] },
      { id: "ch8-s6-9", no: 9, label: "9.", text: "তলত দিয়া পৰিস্থিতিবোৰৰ ভিতৰত যিবোৰ সম্ভৱপৰ সেইবোৰ উল্লেখ কৰা আৰু প্ৰত্যেকৰে একোটাকৈ উদাহৰণ দিয়া।", parts: ["(a) স্থিৰ ত্বৰণ কিন্তু শূন্য বেগৰ বস্তু।", "(b) কোনো এক দিশত গতিশীল বস্তু এটাৰ ত্বৰণ তাৰ গতিৰ লম্ব দিশত।"] },
      { id: "ch8-s6-10", no: 10, label: "10.", text: "42250 km ব্যাসাৰ্ধৰ বৃত্তীয় কক্ষপথেৰে কৃত্রিম উপগ্রহ এটা প্রদক্ষিণৰত হৈ আছে। যদি ই 24 ঘণ্টাত পৃথিবীক এবাৰ প্ৰদক্ষিণ কৰে তেন্তে তাৰ দ্ৰুতি নিৰ্ণয় কৰা।" }
    ] }
  ]
},
