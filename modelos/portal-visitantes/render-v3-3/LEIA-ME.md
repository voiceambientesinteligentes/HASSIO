# V.3.3: filme contínuo (amostra)

A câmera sai da piscina, entra na sala e passa para a cozinha, sem corte.

- `casa33.py` parte da cena da V.3.2 (`../render-v3-2/casa_final.py`) e troca materiais, móveis, luz e céu.
- Móveis e texturas: Poly Haven, licença CC0, pelo pacote npm `fitout-assets`. `dec.mjs` e `tx.mjs` extraem os arquivos.
- `cam.py`: caminho da câmera. `filme.py 1` gera as imagens (uma a cada 6 quadros basta) e `filme.py 2` a profundidade.
- `monta33.py q 6 amostra.mp4` cria os quadros do meio, aplica a revelação de `rev.py` e grava o vídeo.
- Os caminhos `/home/user/...` são da máquina onde foi gerado.
- Aprendizado: o ar de "videogame" vinha de superfície lisa demais, fita de LED em todo lado e móvel de forma simples. Textura fotografada, luz quente e desfoque de lente resolveram.
