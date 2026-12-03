/* Paper metadata retrieved from the arXiv API. Summaries and tags are editorial. */
const PAPERS = [
  {
    "id": "1609.03499",
    "title": "WaveNet: A Generative Model for Raw Audio",
    "authors": [
      "Aaron van den Oord",
      "Sander Dieleman",
      "Heiga Zen",
      "Karen Simonyan",
      "Oriol Vinyals",
      "Alex Graves",
      "Nal Kalchbrenner",
      "Andrew Senior",
      "Koray Kavukcuoglu"
    ],
    "year": 2016,
    "date": "2016-09-12",
    "category": "codec",
    "alias": null,
    "blurb": "The foundational autoregressive model that predicts raw audio sample by sample, bringing neural networks to speech and music synthesis.",
    "tags": [
      "autoregressive",
      "raw audio"
    ],
    "code": null
  },
  {
    "id": "1612.07837",
    "title": "SampleRNN: An Unconditional End-to-End Neural Audio Generation Model",
    "authors": [
      "Soroush Mehri",
      "Kundan Kumar",
      "Ishaan Gulrajani",
      "Rithesh Kumar",
      "Shubham Jain",
      "Jose Sotelo",
      "Aaron Courville",
      "Yoshua Bengio"
    ],
    "year": 2016,
    "date": "2016-12-22",
    "category": "codec",
    "alias": null,
    "blurb": "A hierarchical RNN that models raw audio at several timescales — one of the first end-to-end unconditional neural audio generators.",
    "tags": [
      "autoregressive",
      "RNN"
    ],
    "code": "https://github.com/soroushmehr/sampleRNN_ICLR2017"
  },
  {
    "id": "1802.08435",
    "title": "Efficient Neural Audio Synthesis",
    "authors": [
      "Nal Kalchbrenner",
      "Erich Elsen",
      "Karen Simonyan",
      "Seb Noury",
      "Norman Casagrande",
      "Edward Lockhart",
      "Florian Stimberg",
      "Aaron van den Oord",
      "Sander Dieleman",
      "Koray Kavukcuoglu"
    ],
    "year": 2018,
    "date": "2018-02-23",
    "category": "codec",
    "alias": "WaveRNN",
    "blurb": "A sparse, batched single-layer RNN that made high-fidelity neural audio synthesis fast enough for real-time use.",
    "tags": [
      "autoregressive",
      "efficient"
    ],
    "code": null
  },
  {
    "id": "1910.06711",
    "title": "MelGAN: Generative Adversarial Networks for Conditional Waveform Synthesis",
    "authors": [
      "Kundan Kumar",
      "Rithesh Kumar",
      "Thibault de Boissiere",
      "Lucas Gestin",
      "Wei Zhen Teoh",
      "Jose Sotelo",
      "Alexandre de Brebisson",
      "Yoshua Bengio",
      "Aaron Courville"
    ],
    "year": 2019,
    "date": "2019-10-08",
    "category": "codec",
    "alias": null,
    "blurb": "A non-autoregressive GAN vocoder that turns mel spectrograms into waveforms in parallel, dramatically speeding up neural speech synthesis.",
    "tags": [
      "GAN",
      "vocoder"
    ],
    "code": "https://github.com/descriptinc/melgan-neurips"
  },
  {
    "id": "1910.11480",
    "title": "Parallel WaveGAN: A fast waveform generation model based on generative adversarial networks with multi-resolution spectrogram",
    "authors": [
      "Ryuichi Yamamoto",
      "Eunwoo Song",
      "Jae-Min Kim"
    ],
    "year": 2019,
    "date": "2019-10-25",
    "category": "codec",
    "alias": null,
    "blurb": "A GAN-based parallel waveform generator trained with multi-resolution spectrogram loss, avoiding distillation while enabling fast, high-quality vocoding.",
    "tags": [
      "GAN",
      "vocoder"
    ],
    "code": "https://github.com/kan-bayashi/ParallelWaveGAN"
  },
  {
    "id": "2005.00341",
    "title": "Jukebox: A Generative Model for Music",
    "authors": [
      "Prafulla Dhariwal",
      "Heewoo Jun",
      "Christine Payne",
      "Jong Wook Kim",
      "Alec Radford",
      "Ilya Sutskever"
    ],
    "year": 2020,
    "date": "2020-04-30",
    "category": "music",
    "alias": null,
    "blurb": "Combines a multi-scale VQ-VAE with autoregressive transformers to generate minutes of raw-audio music with vocals, conditioned on artist, genre, and lyrics.",
    "tags": [
      "VQ-VAE",
      "transformer"
    ],
    "code": "https://github.com/openai/jukebox"
  },
  {
    "id": "2009.00713",
    "title": "WaveGrad: Estimating Gradients for Waveform Generation",
    "authors": [
      "Nanxin Chen",
      "Yu Zhang",
      "Heiga Zen",
      "Ron J. Weiss",
      "Mohammad Norouzi",
      "William Chan"
    ],
    "year": 2020,
    "date": "2020-09-02",
    "category": "codec",
    "alias": null,
    "blurb": "A diffusion vocoder that estimates gradients for waveform generation, offering a fast non-autoregressive alternative to autoregressive synthesis.",
    "tags": [
      "diffusion",
      "vocoder"
    ],
    "code": "https://github.com/ivanvovk/WaveGrad"
  },
  {
    "id": "2009.09761",
    "title": "DiffWave: A Versatile Diffusion Model for Audio Synthesis",
    "authors": [
      "Zhifeng Kong",
      "Wei Ping",
      "Jiaji Huang",
      "Kexin Zhao",
      "Bryan Catanzaro"
    ],
    "year": 2020,
    "date": "2020-09-21",
    "category": "codec",
    "alias": null,
    "blurb": "A versatile diffusion model for conditional and unconditional waveform synthesis that matches or beats strong autoregressive and GAN baselines.",
    "tags": [
      "diffusion",
      "vocoder"
    ],
    "code": "https://github.com/lmnt-com/diffwave"
  },
  {
    "id": "2010.05646",
    "title": "HiFi-GAN: Generative Adversarial Networks for Efficient and High Fidelity Speech Synthesis",
    "authors": [
      "Jungil Kong",
      "Jaehyeon Kim",
      "Jaekyoung Bae"
    ],
    "year": 2020,
    "date": "2020-10-12",
    "category": "codec",
    "alias": null,
    "blurb": "A GAN vocoder with multi-period and multi-scale discriminators that delivers high-fidelity speech efficiently and became a standard baseline.",
    "tags": [
      "GAN",
      "vocoder"
    ],
    "code": "https://github.com/jik876/hifi-gan"
  },
  {
    "id": "2011.06801",
    "title": "A Comprehensive Survey on Deep Music Generation: Multi-level Representations, Algorithms, Evaluations, and Future Directions",
    "authors": [
      "Shulei Ji",
      "Jing Luo",
      "Xinyu Yang"
    ],
    "year": 2020,
    "date": "2020-11-13",
    "category": "music",
    "alias": "Music generation survey",
    "blurb": "A broad survey of deep music generation, covering symbolic and audio representations, model families, evaluation, and open research directions.",
    "tags": [
      "survey",
      "music"
    ],
    "code": null
  },
  {
    "id": "2107.03312",
    "title": "SoundStream: An End-to-End Neural Audio Codec",
    "authors": [
      "Neil Zeghidour",
      "Alejandro Luebs",
      "Ahmed Omran",
      "Jan Skoglund",
      "Marco Tagliasacchi"
    ],
    "year": 2021,
    "date": "2021-07-07",
    "category": "codec",
    "alias": null,
    "blurb": "An end-to-end neural audio codec with residual vector quantization and adversarial reconstruction, streaming high-quality audio at low bitrates.",
    "tags": [
      "codec",
      "RVQ"
    ],
    "code": null
  },
  {
    "id": "2206.04658",
    "title": "BigVGAN: A Universal Neural Vocoder with Large-Scale Training",
    "authors": [
      "Sang-gil Lee",
      "Wei Ping",
      "Boris Ginsburg",
      "Bryan Catanzaro",
      "Sungroh Yoon"
    ],
    "year": 2022,
    "date": "2022-06-09",
    "category": "codec",
    "alias": null,
    "blurb": "A large-scale universal vocoder with anti-aliased periodic activations that generalizes to unseen speakers, languages, and recording conditions.",
    "tags": [
      "GAN",
      "vocoder"
    ],
    "code": "https://github.com/NVIDIA/BigVGAN"
  },
  {
    "id": "2209.03143",
    "title": "AudioLM: a Language Modeling Approach to Audio Generation",
    "authors": [
      "Zalán Borsos",
      "Raphaël Marinier",
      "Damien Vincent",
      "Eugene Kharitonov",
      "Olivier Pietquin",
      "Matt Sharifi",
      "Dominik Roblek",
      "Olivier Teboul",
      "David Grangier",
      "Marco Tagliasacchi",
      "Neil Zeghidour"
    ],
    "year": 2022,
    "date": "2022-09-07",
    "category": "speech",
    "alias": null,
    "blurb": "Models audio as discrete tokens and uses a language model to generate speech and piano continuations with long-term coherence from short prompts.",
    "tags": [
      "language model",
      "tokens"
    ],
    "code": null
  },
  {
    "id": "2209.15352",
    "title": "AudioGen: Textually Guided Audio Generation",
    "authors": [
      "Felix Kreuk",
      "Gabriel Synnaeve",
      "Adam Polyak",
      "Uriel Singer",
      "Alexandre Défossez",
      "Jade Copet",
      "Devi Parikh",
      "Yaniv Taigman",
      "Yossi Adi"
    ],
    "year": 2022,
    "date": "2022-09-30",
    "category": "tta",
    "alias": null,
    "blurb": "An autoregressive model over discrete audio tokens, trained on text–audio pairs to generate environmental sounds and sound effects from prompts.",
    "tags": [
      "autoregressive",
      "sound effects"
    ],
    "code": "https://github.com/facebookresearch/audiocraft"
  },
  {
    "id": "2210.13438",
    "title": "High Fidelity Neural Audio Compression",
    "authors": [
      "Alexandre Défossez",
      "Jade Copet",
      "Gabriel Synnaeve",
      "Yossi Adi"
    ],
    "year": 2022,
    "date": "2022-10-24",
    "category": "codec",
    "alias": "EnCodec",
    "blurb": "A streaming neural audio codec with residual vector quantization and entropy coding — the tokenizer behind many later audio language models.",
    "tags": [
      "codec",
      "RVQ"
    ],
    "code": "https://github.com/facebookresearch/encodec"
  },
  {
    "id": "2211.03089",
    "title": "I Hear Your True Colors: Image Guided Audio Generation",
    "authors": [
      "Roy Sheffer",
      "Yossi Adi"
    ],
    "year": 2022,
    "date": "2022-11-06",
    "category": "vta",
    "alias": "Im2Wav",
    "blurb": "Generates semantically matching sound effects from an image and text, an early image-guided approach to neural audio generation.",
    "tags": [
      "image-to-audio",
      "tokens"
    ],
    "code": "https://github.com/RoySheffer/im2wav"
  },
  {
    "id": "2301.02111",
    "title": "Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers",
    "authors": [
      "Chengyi Wang",
      "Sanyuan Chen",
      "Yu Wu",
      "Ziqiang Zhang",
      "Long Zhou",
      "Shujie Liu",
      "Zhuo Chen",
      "Yanqing Liu",
      "Huaming Wang",
      "Jinyu Li",
      "Lei He",
      "Sheng Zhao",
      "Furu Wei"
    ],
    "year": 2023,
    "date": "2023-01-05",
    "category": "speech",
    "alias": "VALL-E",
    "blurb": "Treats text-to-speech as codec-token language modeling, enabling zero-shot voice cloning from a three-second enrollment recording.",
    "tags": [
      "zero-shot TTS",
      "codec LM"
    ],
    "code": null
  },
  {
    "id": "2301.11325",
    "title": "MusicLM: Generating Music From Text",
    "authors": [
      "Andrea Agostinelli",
      "Timo I. Denk",
      "Zalán Borsos",
      "Jesse Engel",
      "Mauro Verzetti",
      "Antoine Caillon",
      "Qingqing Huang",
      "Aren Jansen",
      "Adam Roberts",
      "Marco Tagliasacchi",
      "Matt Sharifi",
      "Neil Zeghidour",
      "Christian Frank"
    ],
    "year": 2023,
    "date": "2023-01-26",
    "category": "music",
    "alias": null,
    "blurb": "A hierarchical token-based model that generates high-fidelity music from text descriptions, with melody and humming conditioning.",
    "tags": [
      "text-to-music",
      "tokens"
    ],
    "code": null
  },
  {
    "id": "2301.12503",
    "title": "AudioLDM: Text-to-Audio Generation with Latent Diffusion Models",
    "authors": [
      "Haohe Liu",
      "Zehua Chen",
      "Yi Yuan",
      "Xinhao Mei",
      "Xubo Liu",
      "Danilo Mandic",
      "Wenwu Wang",
      "Mark D. Plumbley"
    ],
    "year": 2023,
    "date": "2023-01-29",
    "category": "tta",
    "alias": null,
    "blurb": "Latent diffusion in a CLAP-conditioned audio space; supports text-to-audio, audio editing, and style transfer with one model.",
    "tags": [
      "latent diffusion",
      "CLAP"
    ],
    "code": "https://github.com/haoheliu/AudioLDM"
  },
  {
    "id": "2301.12661",
    "title": "Make-An-Audio: Text-To-Audio Generation with Prompt-Enhanced Diffusion Models",
    "authors": [
      "Rongjie Huang",
      "Jiawei Huang",
      "Dongchao Yang",
      "Yi Ren",
      "Luping Liu",
      "Mingze Li",
      "Zhenhui Ye",
      "Jinglin Liu",
      "Xiang Yin",
      "Zhou Zhao"
    ],
    "year": 2023,
    "date": "2023-01-30",
    "category": "tta",
    "alias": null,
    "blurb": "A prompt-enhanced diffusion model with a text-to-audio data pipeline and duration prediction, generating diverse sound effects from text.",
    "tags": [
      "diffusion",
      "sound effects"
    ],
    "code": "https://github.com/Text-to-Audio/Make-An-Audio"
  },
  {
    "id": "2301.12662",
    "title": "SingSong: Generating musical accompaniments from singing",
    "authors": [
      "Chris Donahue",
      "Antoine Caillon",
      "Adam Roberts",
      "Ethan Manilow",
      "Philippe Esling",
      "Andrea Agostinelli",
      "Mauro Verzetti",
      "Ian Simon",
      "Olivier Pietquin",
      "Neil Zeghidour",
      "Jesse Engel"
    ],
    "year": 2023,
    "date": "2023-01-30",
    "category": "music",
    "alias": null,
    "blurb": "Generates instrumental accompaniments for singing by encoding the vocal into audio tokens and synthesizing a matching backing track.",
    "tags": [
      "accompaniment",
      "tokens"
    ],
    "code": null
  },
  {
    "id": "2302.03540",
    "title": "Speak, Read and Prompt: High-Fidelity Text-to-Speech with Minimal Supervision",
    "authors": [
      "Eugene Kharitonov",
      "Damien Vincent",
      "Zalán Borsos",
      "Raphaël Marinier",
      "Sertan Girgin",
      "Olivier Pietquin",
      "Matt Sharifi",
      "Marco Tagliasacchi",
      "Neil Zeghidour"
    ],
    "year": 2023,
    "date": "2023-02-07",
    "category": "speech",
    "alias": "SPEAR-TTS",
    "blurb": "A two-stage TTS approach that predicts semantic tokens before acoustic tokens, enabling high-fidelity synthesis with minimal supervision.",
    "tags": [
      "TTS",
      "semantic tokens"
    ],
    "code": null
  },
  {
    "id": "2302.03917",
    "title": "Noise2Music: Text-conditioned Music Generation with Diffusion Models",
    "authors": [
      "Qingqing Huang",
      "Daniel S. Park",
      "Tao Wang",
      "Timo I. Denk",
      "Andy Ly",
      "Nanxin Chen",
      "Zhengdong Zhang",
      "Zhishuai Zhang",
      "Jiahui Yu",
      "Christian Frank",
      "Jesse Engel",
      "Quoc V. Le",
      "William Chan",
      "Zhifeng Chen",
      "Wei Han"
    ],
    "year": 2023,
    "date": "2023-02-08",
    "category": "music",
    "alias": null,
    "blurb": "A diffusion-based text-to-music generator with cascading stages, trained on large-scale text–audio pairs.",
    "tags": [
      "diffusion",
      "text-to-music"
    ],
    "code": null
  },
  {
    "id": "2304.09116",
    "title": "NaturalSpeech 2: Latent Diffusion Models are Natural and Zero-Shot Speech and Singing Synthesizers",
    "authors": [
      "Kai Shen",
      "Zeqian Ju",
      "Xu Tan",
      "Yanqing Liu",
      "Yichong Leng",
      "Lei He",
      "Tao Qin",
      "Sheng Zhao",
      "Jiang Bian"
    ],
    "year": 2023,
    "date": "2023-04-18",
    "category": "speech",
    "alias": null,
    "blurb": "Latent-diffusion TTS with a neural codec and duration/pitch predictors, producing natural zero-shot speech and singing.",
    "tags": [
      "latent diffusion",
      "zero-shot TTS"
    ],
    "code": null
  },
  {
    "id": "2304.13731",
    "title": "Text-to-Audio Generation using Instruction-Tuned LLM and Latent Diffusion Model",
    "authors": [
      "Deepanway Ghosal",
      "Navonil Majumder",
      "Ambuj Mehrish",
      "Soujanya Poria"
    ],
    "year": 2023,
    "date": "2023-04-24",
    "category": "tta",
    "alias": "Tango",
    "blurb": "Uses an instruction-tuned LLM to enrich prompts and a latent diffusion model to generate realistic text-conditioned sound effects.",
    "tags": [
      "latent diffusion",
      "LLM prompts"
    ],
    "code": "https://github.com/declare-lab/tango"
  },
  {
    "id": "2305.09636",
    "title": "SoundStorm: Efficient Parallel Audio Generation",
    "authors": [
      "Zalán Borsos",
      "Matt Sharifi",
      "Damien Vincent",
      "Eugene Kharitonov",
      "Neil Zeghidour",
      "Marco Tagliasacchi"
    ],
    "year": 2023,
    "date": "2023-05-16",
    "category": "speech",
    "alias": null,
    "blurb": "Parallel, non-autoregressive audio generation with a bidirectional transformer over SoundStream tokens for fast, high-quality speech and audio.",
    "tags": [
      "parallel decoding",
      "tokens"
    ],
    "code": null
  },
  {
    "id": "2305.18474",
    "title": "Make-An-Audio 2: Temporal-Enhanced Text-to-Audio Generation",
    "authors": [
      "Jiawei Huang",
      "Yi Ren",
      "Rongjie Huang",
      "Dongchao Yang",
      "Zhenhui Ye",
      "Chen Zhang",
      "Jinglin Liu",
      "Xiang Yin",
      "Zejun Ma",
      "Zhou Zhao"
    ],
    "year": 2023,
    "date": "2023-05-29",
    "category": "tta",
    "alias": null,
    "blurb": "Adds LLM-augmented captions and temporal conditioning to text-to-audio diffusion, improving alignment and longer-form generation.",
    "tags": [
      "temporal control",
      "diffusion"
    ],
    "code": "https://github.com/Text-to-Audio/Make-An-Audio-2"
  },
  {
    "id": "2306.00814",
    "title": "Vocos: Closing the gap between time-domain and Fourier-based neural vocoders for high-quality audio synthesis",
    "authors": [
      "Hubert Siuzdak"
    ],
    "year": 2023,
    "date": "2023-06-01",
    "category": "codec",
    "alias": null,
    "blurb": "Predicts complex STFT coefficients with a ConvNeXt backbone, closing the quality gap to time-domain vocoders at much lower compute.",
    "tags": [
      "vocoder",
      "Fourier"
    ],
    "code": "https://github.com/gemelo-ai/vocos"
  },
  {
    "id": "2306.05284",
    "title": "Simple and Controllable Music Generation",
    "authors": [
      "Jade Copet",
      "Felix Kreuk",
      "Itai Gat",
      "Tal Remez",
      "David Kant",
      "Gabriel Synnaeve",
      "Yossi Adi",
      "Alexandre Défossez"
    ],
    "year": 2023,
    "date": "2023-06-08",
    "category": "music",
    "alias": "MusicGen",
    "blurb": "A single-stage transformer over EnCodec tokens for controllable music generation from text and melodic prompts.",
    "tags": [
      "text-to-music",
      "transformer"
    ],
    "code": "https://github.com/facebookresearch/audiocraft"
  },
  {
    "id": "2306.06546",
    "title": "High-Fidelity Audio Compression with Improved RVQGAN",
    "authors": [
      "Rithesh Kumar",
      "Prem Seetharaman",
      "Alejandro Luebs",
      "Ishaan Kumar",
      "Kundan Kumar"
    ],
    "year": 2023,
    "date": "2023-06-11",
    "category": "codec",
    "alias": "DAC",
    "blurb": "An improved RVQGAN codec with better quantization and periodic activations, delivering high-fidelity compression across audio domains.",
    "tags": [
      "codec",
      "RVQGAN"
    ],
    "code": "https://github.com/descriptinc/descript-audio-codec"
  },
  {
    "id": "2306.07691",
    "title": "StyleTTS 2: Towards Human-Level Text-to-Speech through Style Diffusion and Adversarial Training with Large Speech Language Models",
    "authors": [
      "Yinghao Aaron Li",
      "Cong Han",
      "Vinay S. Raghavan",
      "Gavin Mischler",
      "Nima Mesgarani"
    ],
    "year": 2023,
    "date": "2023-06-13",
    "category": "speech",
    "alias": null,
    "blurb": "Combines style diffusion with adversarial training and large speech language models, reaching human-level naturalness in zero-shot TTS.",
    "tags": [
      "style diffusion",
      "zero-shot TTS"
    ],
    "code": "https://github.com/yl4579/StyleTTS2"
  },
  {
    "id": "2306.15687",
    "title": "Voicebox: Text-Guided Multilingual Universal Speech Generation at Scale",
    "authors": [
      "Matthew Le",
      "Apoorv Vyas",
      "Bowen Shi",
      "Brian Karrer",
      "Leda Sari",
      "Rashel Moritz",
      "Mary Williamson",
      "Vimal Manohar",
      "Yossi Adi",
      "Jay Mahadeokar",
      "Wei-Ning Hsu"
    ],
    "year": 2023,
    "date": "2023-06-23",
    "category": "speech",
    "alias": null,
    "blurb": "A text-guided, multilingual speech model trained with flow matching on masked audio, supporting TTS, editing, and style transfer.",
    "tags": [
      "flow matching",
      "speech editing"
    ],
    "code": null
  },
  {
    "id": "2306.17203",
    "title": "Diff-Foley: Synchronized Video-to-Audio Synthesis with Latent Diffusion Models",
    "authors": [
      "Simian Luo",
      "Chuanhao Yan",
      "Chenxu Hu",
      "Hang Zhao"
    ],
    "year": 2023,
    "date": "2023-06-29",
    "category": "vta",
    "alias": null,
    "blurb": "A latent diffusion video-to-audio model with contrastive audio–visual pretraining, producing sound effects synchronized to video.",
    "tags": [
      "video-to-audio",
      "latent diffusion"
    ],
    "code": "https://github.com/luosiallen/Diff-Foley"
  },
  {
    "id": "2307.04686",
    "title": "VampNet: Music Generation via Masked Acoustic Token Modeling",
    "authors": [
      "Hugo Flores Garcia",
      "Prem Seetharaman",
      "Rithesh Kumar",
      "Bryan Pardo"
    ],
    "year": 2023,
    "date": "2023-07-10",
    "category": "music",
    "alias": null,
    "blurb": "Uses masked acoustic token modeling for music generation and infilling, supporting continuation, variation, and accompaniment in one model.",
    "tags": [
      "masked modeling",
      "music"
    ],
    "code": "https://github.com/hugofloresgarcia/vampnet"
  },
  {
    "id": "2308.05734",
    "title": "AudioLDM 2: Learning Holistic Audio Generation with Self-supervised Pretraining",
    "authors": [
      "Haohe Liu",
      "Yi Yuan",
      "Xubo Liu",
      "Xinhao Mei",
      "Qiuqiang Kong",
      "Qiao Tian",
      "Yuping Wang",
      "Wenwu Wang",
      "Yuxuan Wang",
      "Mark D. Plumbley"
    ],
    "year": 2023,
    "date": "2023-08-10",
    "category": "tta",
    "alias": null,
    "blurb": "Learns a shared audio language through self-supervised pretraining, unifying text-to-audio, text-to-music, and text-to-speech.",
    "tags": [
      "latent diffusion",
      "self-supervised"
    ],
    "code": "https://github.com/haoheliu/AudioLDM2"
  },
  {
    "id": "2309.08051",
    "title": "Retrieval-Augmented Text-to-Audio Generation",
    "authors": [
      "Yi Yuan",
      "Haohe Liu",
      "Xubo Liu",
      "Qiushi Huang",
      "Mark D. Plumbley",
      "Wenwu Wang"
    ],
    "year": 2023,
    "date": "2023-09-14",
    "category": "tta",
    "alias": "Re-AudioLDM",
    "blurb": "Retrieves semantically similar audio–text pairs to condition a diffusion model, improving text-to-audio fidelity without retraining from scratch.",
    "tags": [
      "retrieval",
      "diffusion"
    ],
    "code": null
  },
  {
    "id": "2309.10537",
    "title": "FoleyGen: Visually-Guided Audio Generation",
    "authors": [
      "Xinhao Mei",
      "Varun Nagaraja",
      "Gael Le Lan",
      "Zhaoheng Ni",
      "Ernie Chang",
      "Yangyang Shi",
      "Vikas Chandra"
    ],
    "year": 2023,
    "date": "2023-09-19",
    "category": "vta",
    "alias": null,
    "blurb": "Formulates visually guided Foley generation as language modeling over discrete audio tokens conditioned on video frames.",
    "tags": [
      "video-to-audio",
      "language model"
    ],
    "code": null
  },
  {
    "id": "2311.07069",
    "title": "Music ControlNet: Multiple Time-varying Controls for Music Generation",
    "authors": [
      "Shih-Lun Wu",
      "Chris Donahue",
      "Shinji Watanabe",
      "Nicholas J. Bryan"
    ],
    "year": 2023,
    "date": "2023-11-13",
    "category": "music",
    "alias": null,
    "blurb": "Adds multiple time-varying control signals — melody, dynamics, and rhythm — to text-to-music diffusion models.",
    "tags": [
      "controllable",
      "diffusion"
    ],
    "code": null
  },
  {
    "id": "2311.08355",
    "title": "Mustango: Toward Controllable Text-to-Music Generation",
    "authors": [
      "Jan Melechovsky",
      "Zixun Guo",
      "Deepanway Ghosal",
      "Navonil Majumder",
      "Dorien Herremans",
      "Soujanya Poria"
    ],
    "year": 2023,
    "date": "2023-11-14",
    "category": "music",
    "alias": null,
    "blurb": "A controllable text-to-music system built on instruction-tuned LLMs and diffusion, with chord and beat conditioning.",
    "tags": [
      "controllable",
      "LLM"
    ],
    "code": "https://github.com/AMAAI-Lab/Mustango"
  },
  {
    "id": "2312.15821",
    "title": "Audiobox: Unified Audio Generation with Natural Language Prompts",
    "authors": [
      "Apoorv Vyas",
      "Bowen Shi",
      "Matthew Le",
      "Andros Tjandra",
      "Yi-Chiao Wu",
      "Baishan Guo",
      "Jiemin Zhang",
      "Xinyue Zhang",
      "Robert Adkins",
      "William Ngan",
      "Jeff Wang",
      "Ivan Cruz",
      "Bapi Akula",
      "Akinniyi Akinyemi",
      "Brian Ellis",
      "Rashel Moritz",
      "Yael Yungster",
      "Alice Rakotoarison",
      "Liang Tan",
      "Chris Summers",
      "Carleigh Wood",
      "Joshua Lane",
      "Mary Williamson",
      "Wei-Ning Hsu"
    ],
    "year": 2023,
    "date": "2023-12-25",
    "category": "tta",
    "alias": null,
    "blurb": "A unified framework for generating speech, music, and sound effects from natural-language prompts using shared token representations.",
    "tags": [
      "unified",
      "tokens"
    ],
    "code": null
  },
  {
    "id": "2401.04577",
    "title": "Masked Audio Generation using a Single Non-Autoregressive Transformer",
    "authors": [
      "Alon Ziv",
      "Itai Gat",
      "Gael Le Lan",
      "Tal Remez",
      "Felix Kreuk",
      "Alexandre Défossez",
      "Jade Copet",
      "Gabriel Synnaeve",
      "Yossi Adi"
    ],
    "year": 2024,
    "date": "2024-01-09",
    "category": "music",
    "alias": "MAGNeT",
    "blurb": "A masked generative transformer that produces music and audio in parallel with far fewer sampling steps than autoregressive models.",
    "tags": [
      "masked generation",
      "parallel"
    ],
    "code": "https://github.com/facebookresearch/audiocraft"
  },
  {
    "id": "2402.17723",
    "title": "Seeing and Hearing: Open-domain Visual-Audio Generation with Diffusion Latent Aligners",
    "authors": [
      "Yazhou Xing",
      "Yingqing He",
      "Zeyue Tian",
      "Xintao Wang",
      "Qifeng Chen"
    ],
    "year": 2024,
    "date": "2024-02-27",
    "category": "vta",
    "alias": "Seeing & Hearing",
    "blurb": "Diffusion latent aligners that unify visual-to-audio and audio-to-visual generation in a single open-domain framework.",
    "tags": [
      "unified",
      "diffusion"
    ],
    "code": null
  },
  {
    "id": "2403.03100",
    "title": "NaturalSpeech 3: Zero-Shot Speech Synthesis with Factorized Codec and Diffusion Models",
    "authors": [
      "Zeqian Ju",
      "Yuancheng Wang",
      "Kai Shen",
      "Xu Tan",
      "Detai Xin",
      "Dongchao Yang",
      "Yanqing Liu",
      "Yichong Leng",
      "Kaitao Song",
      "Siliang Tang",
      "Zhizheng Wu",
      "Tao Qin",
      "Xiang-Yang Li",
      "Wei Ye",
      "Shikun Zhang",
      "Jiang Bian",
      "Lei He",
      "Jinyu Li",
      "Sheng Zhao"
    ],
    "year": 2024,
    "date": "2024-03-05",
    "category": "speech",
    "alias": null,
    "blurb": "A factorized codec and diffusion model that disentangles content, prosody, timbre, and detail for zero-shot speech synthesis.",
    "tags": [
      "factorized codec",
      "zero-shot TTS"
    ],
    "code": null
  },
  {
    "id": "2404.09956",
    "title": "Tango 2: Aligning Diffusion-based Text-to-Audio Generations through Direct Preference Optimization",
    "authors": [
      "Navonil Majumder",
      "Chia-Yu Hung",
      "Deepanway Ghosal",
      "Wei-Ning Hsu",
      "Rada Mihalcea",
      "Soujanya Poria"
    ],
    "year": 2024,
    "date": "2024-04-15",
    "category": "tta",
    "alias": null,
    "blurb": "Aligns text-to-audio diffusion models with human preferences using direct preference optimization, improving perceptual quality.",
    "tags": [
      "preference optimization",
      "diffusion"
    ],
    "code": null
  },
  {
    "id": "2406.00146",
    "title": "A Survey of Deep Learning Audio Generation Methods",
    "authors": [
      "Matej Božić",
      "Marko Horvat"
    ],
    "year": 2024,
    "date": "2024-05-31",
    "category": "tta",
    "alias": "Audio generation survey",
    "blurb": "A survey of deep-learning audio generation covering autoregressive, GAN, diffusion, and token-based methods, plus evaluation practice.",
    "tags": [
      "survey",
      "overview"
    ],
    "code": null
  },
  {
    "id": "2406.15487",
    "title": "Improving Text-To-Audio Models with Synthetic Captions",
    "authors": [
      "Zhifeng Kong",
      "Sang-gil Lee",
      "Deepanway Ghosal",
      "Navonil Majumder",
      "Ambuj Mehrish",
      "Rafael Valle",
      "Soujanya Poria",
      "Bryan Catanzaro"
    ],
    "year": 2024,
    "date": "2024-06-18",
    "category": "tta",
    "alias": "Synthetic captions",
    "blurb": "Shows that LLM-generated and rewritten captions substantially improve text-to-audio training, especially for rare sounds.",
    "tags": [
      "data augmentation",
      "LLM"
    ],
    "code": null
  },
  {
    "id": "2407.01494",
    "title": "FoleyCrafter: Bring Silent Videos to Life with Lifelike and Synchronized Sounds",
    "authors": [
      "Yiming Zhang",
      "Yicheng Gu",
      "Yanhong Zeng",
      "Zhening Xing",
      "Yuancheng Wang",
      "Zhizheng Wu",
      "Kai Chen"
    ],
    "year": 2024,
    "date": "2024-07-01",
    "category": "vta",
    "alias": null,
    "blurb": "A video-to-audio framework with semantic and temporal adapters plus timestamp control for synchronized, lifelike Foley.",
    "tags": [
      "video-to-audio",
      "temporal control"
    ],
    "code": "https://github.com/open-mmlab/FoleyCrafter"
  },
  {
    "id": "2407.05407",
    "title": "CosyVoice: A Scalable Multilingual Zero-shot Text-to-speech Synthesizer based on Supervised Semantic Tokens",
    "authors": [
      "Zhihao Du",
      "Qian Chen",
      "Shiliang Zhang",
      "Kai Hu",
      "Heng Lu",
      "Yexin Yang",
      "Hangrui Hu",
      "Siqi Zheng",
      "Yue Gu",
      "Ziyang Ma",
      "Zhifu Gao",
      "Zhijie Yan"
    ],
    "year": 2024,
    "date": "2024-07-07",
    "category": "speech",
    "alias": null,
    "blurb": "A scalable multilingual zero-shot TTS system built on supervised semantic tokens and flow matching, with voice-cloning controls.",
    "tags": [
      "zero-shot TTS",
      "flow matching"
    ],
    "code": "https://github.com/FunAudioLLM/CosyVoice"
  },
  {
    "id": "2407.14358",
    "title": "Stable Audio Open",
    "authors": [
      "Zach Evans",
      "Julian D. Parker",
      "CJ Carr",
      "Zack Zukowski",
      "Josiah Taylor",
      "Jordi Pons"
    ],
    "year": 2024,
    "date": "2024-07-19",
    "category": "tta",
    "alias": null,
    "blurb": "An open text-to-audio model trained on Creative Commons audio, using a timing-conditioned diffusion transformer for effects and loops.",
    "tags": [
      "open model",
      "latent diffusion"
    ],
    "code": "https://github.com/Stability-AI/stable-audio-tools"
  },
  {
    "id": "2408.16532",
    "title": "WavTokenizer: an Efficient Acoustic Discrete Codec Tokenizer for Audio Language Modeling",
    "authors": [
      "Shengpeng Ji",
      "Ziyue Jiang",
      "Wen Wang",
      "Yifu Chen",
      "Minghui Fang",
      "Jialong Zuo",
      "Qian Yang",
      "Xize Cheng",
      "Zehan Wang",
      "Ruiqi Li",
      "Ziang Zhang",
      "Xiaoda Yang",
      "Rongjie Huang",
      "Yidi Jiang",
      "Qian Chen",
      "Siqi Zheng",
      "Zhou Zhao"
    ],
    "year": 2024,
    "date": "2024-08-29",
    "category": "codec",
    "alias": null,
    "blurb": "A compact discrete audio tokenizer with a single codebook and low token rate, designed for efficient audio language modeling.",
    "tags": [
      "codec",
      "tokenizer"
    ],
    "code": "https://github.com/jishengpeng/WavTokenizer"
  },
  {
    "id": "2409.09214",
    "title": "Seed-Music: A Unified Framework for High Quality and Controlled Music Generation",
    "authors": [
      "Ye Bai",
      "Haonan Chen",
      "Jitong Chen",
      "Zhuo Chen",
      "Yi Deng",
      "Xiaohong Dong",
      "Lamtharn Hantrakul",
      "Weituo Hao",
      "Qingqing Huang",
      "Zhongyi Huang",
      "Dongya Jia",
      "Feihu La",
      "Duc Le",
      "Bochen Li",
      "Chumin Li",
      "Hui Li",
      "Xingxing Li",
      "Shouda Liu",
      "Wei-Tsung Lu",
      "Yiqing Lu",
      "Andrew Shaw",
      "Janne Spijkervet",
      "Yakun Sun",
      "Bo Wang",
      "Ju-Chiang Wang",
      "Yuping Wang",
      "Yuxuan Wang",
      "Ling Xu",
      "Yifeng Yang",
      "Chao Yao",
      "Shuo Zhang",
      "Yang Zhang",
      "Yilin Zhang",
      "Hang Zhao",
      "Ziyi Zhao",
      "Dejian Zhong",
      "Shicen Zhou",
      "Pei Zou"
    ],
    "year": 2024,
    "date": "2024-09-13",
    "category": "music",
    "alias": null,
    "blurb": "A unified music generation framework for high-quality, controllable vocal and instrumental creation and editing.",
    "tags": [
      "music",
      "unified"
    ],
    "code": null
  },
  {
    "id": "2410.00037",
    "title": "Moshi: a speech-text foundation model for real-time dialogue",
    "authors": [
      "Alexandre Défossez",
      "Laurent Mazaré",
      "Manu Orsini",
      "Amélie Royer",
      "Patrick Pérez",
      "Hervé Jégou",
      "Edouard Grave",
      "Neil Zeghidour"
    ],
    "year": 2024,
    "date": "2024-09-17",
    "category": "speech",
    "alias": null,
    "blurb": "A full-duplex speech-text foundation model with a streaming codec, enabling real-time spoken dialogue at low latency.",
    "tags": [
      "full-duplex",
      "streaming"
    ],
    "code": "https://github.com/kyutai-labs/moshi"
  },
  {
    "id": "2410.06885",
    "title": "F5-TTS: A Fairytaler that Fakes Fluent and Faithful Speech with Flow Matching",
    "authors": [
      "Yushen Chen",
      "Zhikang Niu",
      "Ziyang Ma",
      "Keqi Deng",
      "Chunhui Wang",
      "Jian Zhao",
      "Kai Yu",
      "Xie Chen"
    ],
    "year": 2024,
    "date": "2024-10-09",
    "category": "speech",
    "alias": null,
    "blurb": "Flow-matching TTS with a diffusion transformer and filler-token padding, producing fluent zero-shot speech from short references.",
    "tags": [
      "flow matching",
      "zero-shot TTS"
    ],
    "code": "https://github.com/SWivid/F5-TTS"
  },
  {
    "id": "2410.14411",
    "title": "SNAC: Multi-Scale Neural Audio Codec",
    "authors": [
      "Hubert Siuzdak",
      "Florian Grötschla",
      "Luca A. Lanzendörfer"
    ],
    "year": 2024,
    "date": "2024-10-18",
    "category": "codec",
    "alias": null,
    "blurb": "A multi-scale neural audio codec with hierarchical token rates, providing coarse-to-fine representations for audio generation.",
    "tags": [
      "codec",
      "multi-scale"
    ],
    "code": "https://github.com/hubertsiuzdak/snac"
  },
  {
    "id": "2412.15322",
    "title": "MMAudio: Taming Multimodal Joint Training for High-Quality Video-to-Audio Synthesis",
    "authors": [
      "Ho Kei Cheng",
      "Masato Ishii",
      "Akio Hayakawa",
      "Takashi Shibuya",
      "Alexander Schwing",
      "Yuki Mitsufuji"
    ],
    "year": 2024,
    "date": "2024-12-19",
    "category": "vta",
    "alias": null,
    "blurb": "Multimodal joint training for high-quality video-to-audio synthesis with a flow-matching model conditioned on video and text.",
    "tags": [
      "video-to-audio",
      "flow matching"
    ],
    "code": "https://github.com/hkchengrex/MMAudio"
  },
  {
    "id": "2503.01183",
    "title": "DiffRhythm: Blazingly Fast and Embarrassingly Simple End-to-End Full-Length Song Generation with Latent Diffusion",
    "authors": [
      "Ziqian Ning",
      "Huakang Chen",
      "Yuepeng Jiang",
      "Chunbo Hao",
      "Guobin Ma",
      "Shuai Wang",
      "Jixun Yao",
      "Lei Xie"
    ],
    "year": 2025,
    "date": "2025-03-03",
    "category": "music",
    "alias": null,
    "blurb": "A non-autoregressive latent diffusion model that generates full-length songs with vocals from lyrics and style prompts in seconds.",
    "tags": [
      "song generation",
      "latent diffusion"
    ],
    "code": "https://github.com/ASLP-lab/DiffRhythm"
  },
  {
    "id": "2503.08638",
    "title": "YuE: Scaling Open Foundation Models for Long-Form Music Generation",
    "authors": [
      "Ruibin Yuan",
      "Hanfeng Lin",
      "Shuyue Guo",
      "Ge Zhang",
      "Jiahao Pan",
      "Yongyi Zang",
      "Haohe Liu",
      "Yiming Liang",
      "Wenye Ma",
      "Xingjian Du",
      "Xinrun Du",
      "Zhen Ye",
      "Tianyu Zheng",
      "Zhengxuan Jiang",
      "Yinghao Ma",
      "Minghao Liu",
      "Zeyue Tian",
      "Ziya Zhou",
      "Liumeng Xue",
      "Xingwei Qu",
      "Yizhi Li",
      "Shangda Wu",
      "Tianhao Shen",
      "Ziyang Ma",
      "Jun Zhan",
      "Chunhui Wang",
      "Yatian Wang",
      "Xiaowei Chi",
      "Xinyue Zhang",
      "Zhenzhu Yang",
      "Xiangzhou Wang",
      "Shansong Liu",
      "Lingrui Mei",
      "Peng Li",
      "Junjie Wang",
      "Jianwei Yu",
      "Guojian Pang",
      "Xu Li",
      "Zihao Wang",
      "Xiaohuan Zhou",
      "Lijun Yu",
      "Emmanouil Benetos",
      "Yong Chen",
      "Chenghua Lin",
      "Xie Chen",
      "Gus Xia",
      "Zhaoxiang Zhang",
      "Chao Zhang",
      "Wenhu Chen",
      "Xinyu Zhou",
      "Xipeng Qiu",
      "Roger Dannenberg",
      "Jiaheng Liu",
      "Jian Yang",
      "Wenhao Huang",
      "Wei Xue",
      "Xu Tan",
      "Yike Guo"
    ],
    "year": 2025,
    "date": "2025-03-11",
    "category": "music",
    "alias": null,
    "blurb": "An open foundation model that scales long-form music generation, turning lyrics into complete songs with vocals and accompaniment.",
    "tags": [
      "long-form",
      "open model"
    ],
    "code": "https://github.com/multimodal-art-projection/YuE"
  },
  {
    "id": "2503.10522",
    "title": "AudioX: A Unified Framework for Anything-to-Audio Generation",
    "authors": [
      "Zeyue Tian",
      "Zhaoyang Liu",
      "Yizhu Jin",
      "Ruibin Yuan",
      "Liumeng Xue",
      "Xu Tan",
      "Qifeng Chen",
      "Wei Xue",
      "Yike Guo"
    ],
    "year": 2025,
    "date": "2025-03-13",
    "category": "tta",
    "alias": null,
    "blurb": "A diffusion transformer that unifies text, image, and video inputs for anything-to-audio generation.",
    "tags": [
      "unified",
      "diffusion transformer"
    ],
    "code": "https://github.com/ZeyueT/AudioX"
  },
  {
    "id": "2611.30714",
    "title": "LiveAudio: From Bidirectional to Autoregressive Diffusion for Real-Time Streaming Video-to-Audio Generation",
    "authors": [
      "Yuxuan Jiang",
      "Zehua Chen",
      "Yusheng Dai",
      "Andong Wang",
      "Weibei Dou",
      "Jun Zhu"
    ],
    "year": 2026,
    "date": "2026-11-23",
    "category": "vta",
    "alias": null,
    "blurb": "Turns a bidirectional video-to-audio model into a streaming generator, producing synchronized sound block by block at real-time speed.",
    "tags": [
      "streaming",
      "real-time",
      "video-to-audio",
      "distillation"
    ],
    "code": null
  },
  {
    "id": "2611.32458",
    "title": "VividAudio: Multi-Event Reference-Conditioned Video-to-Audio Generation",
    "authors": [
      "You Li",
      "Dewei Zhou",
      "Fan Ma",
      "Dongliang He",
      "Yi Yang"
    ],
    "year": 2026,
    "date": "2026-11-24",
    "category": "vta",
    "alias": null,
    "blurb": "A video-to-audio model that lets you place a separate reference sound on each event at a chosen time, keeping multiple Foley elements from bleeding into one another.",
    "tags": [
      "foley",
      "controllable",
      "video-to-audio",
      "reference audio"
    ],
    "code": null
  },
  {
    "id": "2611.36921",
    "title": "WaveRVQ: Iterative Residual Vector Quantization in the Waveform Domain for Neural Audio Coding",
    "authors": [
      "Jin Sakuma",
      "Takashi Maekaku",
      "Keita Goto",
      "Jinchuan Tian",
      "Yusuke Shinohara",
      "Shinji Watanabe"
    ],
    "year": 2026,
    "date": "2026-11-27",
    "category": "codec",
    "alias": null,
    "blurb": "Moves residual vector quantization into the waveform domain, reconstructing audio iteratively and improving codec quality for speech coding and downstream TTS.",
    "tags": [
      "rvq",
      "codec",
      "waveform",
      "speech"
    ],
    "code": null
  },
  {
    "id": "2612.01849",
    "title": "Dr.EMO: De-biased Reward Optimization for Emotionally Expressive Text-to-Speech",
    "authors": [
      "Haishu Zhao",
      "Yuan Ge",
      "Bingsen Zhou",
      "Bingyu Liu",
      "AoKai Hao",
      "Kaiyang Ye",
      "Junxiang Zhang",
      "Chenglong Wang",
      "Jingbo Zhu",
      "Zhengtao Yu",
      "Tong Xiao"
    ],
    "year": 2026,
    "date": "2026-12-01",
    "category": "speech",
    "alias": null,
    "blurb": "A post-training recipe for emotional TTS that replaces biased emotion classifiers with a human-aligned reward model, then optimizes expressiveness with multi-objective policy gradients.",
    "tags": [
      "emotion",
      "reinforcement learning",
      "post-training",
      "tts"
    ],
    "code": null
  },
  {
    "id": "2612.01638",
    "title": "MiguMusic V1.0: Full-Song Generation and Rearrangement via Dual-Codebook Modeling and Cascaded Acoustic Refinement",
    "authors": [
      "Zongcai Du",
      "Guilin Deng",
      "Siyu Yang",
      "Xin Gao",
      "Fubo Han",
      "Zhan Zhang",
      "Binzhe Fu",
      "Yunhao Wang",
      "Donglin Xie",
      "Yan Lu",
      "Kaichang Cheng",
      "Linke Li",
      "Li Zhang",
      "Qiang Fu",
      "Hong Zhu"
    ],
    "year": 2026,
    "date": "2026-12-01",
    "category": "music",
    "alias": null,
    "blurb": "A full-song system that splits music into semantic and acoustic token streams, then renders them with cascaded diffusion transformers and preference-tuned rearrangement.",
    "tags": [
      "full-song",
      "dual-codebook",
      "diffusion",
      "preference tuning"
    ],
    "code": null
  }
];
