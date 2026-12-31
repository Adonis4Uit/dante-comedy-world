. ~/m3/prepara.sh; date; python -c "import torch,transformers,diffusers;print(torch.__version__,torch.get_num_threads())"
cd ~/m3; [ -d TripoSR ] || git clone -q --depth 1 https://github.com/VAST-AI-Research/TripoSR; [ -d TripoSG ] || git clone -q --depth 1 https://github.com/VAST-AI-Research/TripoSG; ls TripoSR TripoSG; date
python - <<'P'
from huggingface_hub import snapshot_download as s
s('VAST-AI/TripoSG', local_dir='/home/user/m3/wG'); print('G'); s('stabilityai/TripoSR', local_dir='/home/user/m3/wR'); print('R')
P
date; du -sh wG wR; ls -la wG wG/*
