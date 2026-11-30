# koomRo™

### Seven-Method AI Music Risk Detector

 **My Thesis Topic:**
> *Development of AI-Based Copyright Music Claim Detection System Using Multi-Signal Neural Audio Processing*

This project is my undergraduate thesis research. The goal is to analyze audio files and estimate copyright claim risks on platforms such as YouTube and digital music distribution services.

Instead of relying on a single audio signal, I use six different audio analysis methods to examine melody, harmony, rhythm, timbre, and audio texture. The seventh method combines all six signal methods using a neural network to make the final similarity and risk assessment.
My system is named "koomRo" with orange theme.
---

## The Seven Signal methods

In my research, I decomposed musical copyright claims into distinct acoustic dimensions:


| Method # | Name | Acoustic Signal / Model | Copyright Dimension I Detect |
| :--- | :--- | :--- | :--- |
| **Method 1** | **Chroma CQT Harmonic Analyzer** | 12-Class Constant-Q Pitch Chroma | Melodic and chord progression plagiarism, even when transposed or re-recorded on different instruments. |
| **Method 2** | **Log-Mel Spectrogram Neural Stream** | 128-Band Perceptual Mel Filterbank | Overall time-frequency acoustic signature and perceptual audio energy overlap. |
| **Method 3** | **MFCC Timbral Stem Discriminator** | 20 Mel-Frequency Cepstral Coefficients | Vocal formants, singer identity, synthesizer presets, and direct master stem theft. |
| **Method 4** | **Tempogram & Metric Onset Analyzer** | Dynamic Onset Correlation Matrix | Beat theft, drum loop duplication, tempo swing, and groove syncopation. |
| **Method 5** | **Tonnetz Tonal Centroid Mapper** | 6-Dimensional Harmonic Vector Space | Geometric tonal movements in fifths and thirds; detects harmonic copying invariant to key transposition. |
| **Method 6** | **Spectral Contrast & Texture Stream** | 7-Band Valley-to-Peak Energy Ratios | Audio mastering dynamics, acoustic brightness, and sound design similarity. |
| **Method 7** | **Multi-Signal Deep Attention Fusion** | Multi-Branch CNN + Self-Attention | **Combined Multi-Signal Model:** Combines all six signal streams using multi-head attention and projects a unified 256-D embedding using Triplet Margin Loss.



---


# My Project Structure

```text
Seven Method Music Risk Detector with AI
│
├── ai_engine/
│   ├── app.py
│   ├── train.py
│   ├── matcher.py
│   ├── signal_extractor.py
│   ├── model.py
│   ├── checkpoints/best_model.pt (this is the file which makes my Ai system trained)
│   ├── data/--precomputed or raw_audio (THIS IS MY DATASET--reference tracks,negatives unrelated,test_queries etc are placed inside raw_audio)
│   └── requirements.txt
│   ├── README.md (this is not the root readme file)
│   └── __pycache__
│
├── src/
│   ├── components/
│   ├── services/
│   ├── data/
│   └── types/
│
├── package.json
├── vite.config.ts
└── README.md(this is the root readme file)
```

---

---

## How I Run My AI Engine Locally

### 1. How I Set Up My Python Virtual Environment
From, my `ai_engine` folder , I had to set up my isolated virtual environment first. I opened powershell and typed:

```powershell
# To Navigate into my AI directory
cd ai_engine

# To Create my virtual environment
python -m venv venv

# To Activate my virtual environment in PowerShell
.\venv\Scripts\Activate.ps1

# To Upgrade pip
python -m pip install --upgrade pip

# To Install my required dependencies
pip install -r requirements.txt
```

> **Note on GPU:** I run inference locally on my CPU/GPU. For full multi-epoch training over large audio datasets, I need to use Google Colab notebook with an NVIDIA T4 GPU (16GB VRAM) and save my checkpoints back to `ai_engine/checkpoints/`in the future.

### 3. How I Launched My FastAPI Backend Server
To start my AI API server that connects directly to my React frontend:

```powershell
python app.py
```
My API runs at http://127.0.0.1:8000

---

## How I Run My React Frontend

In a separate terminal, from the project root directory, I executed:

```powershell
# To Install frontend dependencies, I typed
npm install

# To Start the Vite development server, I typed
npm run dev
```

My frontend application opens at port specified by Vitesuch as `http://localhost:3000` .

---

# Dataset Structure
I placed song files inside this folder of my ai engine.

```text
ai_engine/data/

├── raw_audio/
│   ├── reference_tracks/
│   ├── anchors_original/
│   ├── positives_modified/
│   ├── negatives_unrelated/
│   └── test_queries/
│
└── precomputed/
```

## reference_tracks

I placed my own original songs and some songs of other singers here,
This will be compared against test_queries.
Basically, This is my Primary protected music catalog used for training and similarity retrieval.

My filenames look like this currently, i used both wav and mp3 files.
```text
Majhraate_Mone_Pore.wav
Another_Original_Song.mp3
```
currently my system doesn't show percentage of each method, i need to work on it for experimenting with 7 method singlehandedly.
---

## anchors_original

i kept this folder empty currently because reference track is being used as the original. 

---

## positives_modified

Modified versions of original tracks. But I kept this folder empty because my ai model already creates modified copies to detect while training

Examples:

- Pitch shifted
- Reverb added
- Slowed
- Sped up
- Loudness modified
- Noise injected

---

## negatives_unrelated

Here i placed Songs that should NOT be matched.

Examples:

- Royalty-free music
- Unrelated artists
- Different genres

---

## test_queries

Any songs that i want to test against my Ai system will be placed here.

---

# For Creating Python Environment

I Opened PowerShell and went to directory:

```powershell
cd "C:\Users\Neha\Downloads\Seven Method Music Risk Detector with AI\ai_engine"

python -m venv venv

.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

---

# How I am Training my AI Model:

I have Placed audio files inside this folder

```text
ai_engine/data/raw_audio/reference_tracks/
```

Then I ran:

```powershell
cd ai_engine

.\venv\Scripts\Activate.ps1

python train.py
```

My output already showed:

```text
Starting 5 training epochs...

Epoch [1/5] - Triplet Margin Loss: 0.2928
Epoch [2/5] - Triplet Margin Loss: 0.2934
Epoch [3/5] - Triplet Margin Loss: 0.2993
Epoch [4/5] - Triplet Margin Loss: 0.2839
Epoch [5/5] - Triplet Margin Loss: 0.2526

TRAINING COMPLETE!
```

Trained model:

```text
ai_engine/checkpoints/best_model.pt
```
My current trained ai model is this. Currently 10 reference songs have been used to train my model. 
I used my own original songs for reference tracks.
---

# For Running the AI Backend:

I Opened PowerShell:

```powershell then i pasted directory path
cd "C:\Users\Neha\Downloads\Seven Method Music Risk Detector with AI\ai_engine"

.\venv\Scripts\Activate.ps1

python app.py
```

Backend API:

```text
http://127.0.0.1:8000
```

---

# For Running the Frontend

I Opened another PowerShell window: and typed

```powershell
cd "C:\Users\Neha\Downloads\Seven Method Music Risk Detector with AI"

npm install

npm run dev
```

Then Vite will display a local URL such as:

```text
http://localhost:3000
```

then i Opened the URL displayed in the terminal.

---

# My Research Goal

In this research, I am trying to investigate:

> Can deep attention-based fusion of multiple acoustic signal representations reduce false-positive copyright detections compared to individual signal-analysis methods?

The system is designed to experimentally compare:

- Chroma Features
- Mel Spectrograms
- MFCC Features
- Tempograms
- Tonnetz Features
- Spectral Contrast Features
- Multi-Signal Attention Fusion

to calculate their effectiveness in music copyright risk detection.

---

# Technology Stack

Frontend:

- React
- TypeScript
- Vite

Backend:

- FastAPI
- Python

AI / Machine Learning:

- PyTorch
- Torchaudio
- Librosa
- Scikit-Learn

---

# My Project Name

**koomRo™**

A Seven-Method Deep Neural Music Copyright Risk Detection System. My Ai music Copryright risk detection system is named koomRo. 

---

## Author & Research
- **Author:** Sayema Fatema Jahan
- **Repository:** [Seven-Method-Ai-Music-Risk-Analyzer](https://github.com/SayemaFatemaJahan/Seven-Method-Ai-Music-Risk-Analyzer)
- **Thesis Focus:** Multi-Signal Neural Audio Processing for Music Copyright Claim Detection
