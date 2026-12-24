# Missão Dupla

Jogo de missões cooperativo para uma dupla, com um celular para cada pessoa da família. Abre no navegador e pode ser instalado na tela de início do iPhone e do Android.

Nenhum dado pessoal fica neste repositório. Nomes, PINs, carta e progresso ficam só no banco da família e nos celulares.

## Ligar o banco (uma vez, sem custo)

1. No console do Firebase, crie um projeto no plano Spark, sem Google Analytics.
2. Em Databases & Storage, abra Realtime Database e crie o banco em modo bloqueado (locked mode).
3. Na aba Rules, cole o conteúdo de `banco/regras-modelo.json`, trocando `CODIGO_DA_FAMILIA` por um código próprio de 12 letras e números sorteados. Toque em Publish.
4. Copie o endereço do banco e cole em `config.js`, entre as aspas de `url`.

O endereço do banco pode ser público. O código da família não: nunca o coloque neste repositório.

## Instalar

Abra a página no celular, siga as instruções da primeira tela e digite o código da família uma vez em cada aparelho.

## Mudar o jogo

Depois de alterar qualquer arquivo que não seja o `config.js`, rode `python3 ferramentas/versao.py`, para os celulares pegarem a versão nova.

## Licenças de terceiros

three.js (MIT) e fonte Rubik (SIL Open Font License, em `fontes/LICENCA-Rubik.txt`). O texto da licença do three.js está em `LICENCA-three.txt`.
