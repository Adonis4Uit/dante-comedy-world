# ambiente veloce fuori dal volume (si rifà in un minuto), pesi e sorgenti nel volume
export HOME=/home/user; unset PYTHONPATH
if [ ! -x /tmp/v/bin/python ]; then
  python3 -m venv /tmp/uvv && /tmp/uvv/bin/pip install -q uv
  /tmp/uvv/bin/uv venv -q -p 3.12 /tmp/v || /tmp/uvv/bin/uv venv -q /tmp/v
  /tmp/uvv/bin/uv pip install -q -p /tmp/v/bin/python --index-url https://download.pytorch.org/whl/cpu torch==2.6.0 torchvision==0.21.0
  /tmp/uvv/bin/uv pip install -q -p /tmp/v/bin/python "numpy<2.3" pillow trimesh scipy einops omegaconf transformers==4.49.0 diffusers==0.32.2 accelerate huggingface_hub safetensors scikit-image jaxtyping typeguard peft fast-simplification xatlas PyMCubes opencv-python-headless
fi
export PATH=/tmp/v/bin:$PATH
