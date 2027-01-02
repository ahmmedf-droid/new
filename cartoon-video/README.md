# বাংলা 3D কার্টুন বিজ্ঞাপন (৬০ সেকেন্ড, 1080×1920)

ফাইনাল ভিডিও: `out/cartoon-ad-bangla.mp4`

## নিজের ব্যবসার জন্য বদলানো
- `config.json`: ব্যবসার নাম, ফোন নম্বর, স্লোগান, বোতামের লেখা
- `script.json`: ভয়েসের কথা

তারপর: `npm install && ./build.sh` (কথা বদলালে `./build.sh <voice_model_dir>`)

দরকার: Node, Playwright + Chromium, ffmpeg, Python (`sherpa-onnx numpy soundfile`)।
ভয়েস মডেল: sherpa-onnx `tts-models` রিলিজের `vits-coqui-bn-custom_female`।

"য়" আছে এমন শব্দ (সময়, যায়) ভয়েস মডেল ভুল উচ্চারণ করে, তাই স্ক্রিপ্টে এড়িয়ে চলুন।

মিউজিক ও সাউন্ড ইফেক্ট `src/audio.py` দিয়ে তৈরি, বাইরের কোনো গান বা ছবি ব্যবহার হয়নি। ফন্ট: Baloo Da 2 (SIL OFL)।
