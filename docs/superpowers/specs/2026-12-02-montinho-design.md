# App de pacotes de cartas colecionáveis — design

## Objetivo

App Android pessoal para abrir pacotes de cartas colecionáveis e montar álbuns. Reproduz a sensação de abrir pack do FIFA Ultimate Team (sorte, raridade, brilho, suspense) sem dinheiro envolvido. É de uso exclusivo do Samuel, sem fins comerciais e sem Play Store.

O app existe para dar a sensação de abrir pack e de completar coleção sem gastar dinheiro. Por isso o álbum avança num ritmo controlado (packs que chegam ao longo do dia e sequência de dias), e existe um modo separado para abrir à vontade sem afetar o álbum.

## Metas

- Abrir pack com cerimônia: plástico, rasgo, brilho, cartas viradas para baixo, revelação uma a uma.
- 5 raridades reconhecíveis só pelo visual, sem texto de raridade na carta.
- Álbuns por coleção, finitos, com contador e cartas faltantes à mostra.
- Packs chegam ao longo do dia; coletar em dias seguidos rende packs com garantia.
- Modo "matar ansiedade" para abrir sem limite, sem efeito no álbum.

## Fora do escopo (primeira versão)

- Álbuns além de Cidades (Carros, Armas, Futebol, Games entram depois).
- Troca do montinho de bater por packs.
- Mini-jogo de bater carta.
- Qualquer compra, moeda ou loja.

## O que faria o app falhar mesmo funcionando

- O modo matar ansiedade virar o caminho mais rápido para completar o álbum.
- Perder a coleção por limpeza de dados ou troca de versão.
- Faltar um dia e perder todo o progresso da sequência.
- A raridade ficar previsível antes da carta virar.

## Restrições

- Android, instalado pelo arquivo APK, sem Play Store.
- Funciona offline. Fotos e conteúdo vão dentro do app.
- Lugares reais com fotos do Wikimedia Commons, com crédito do autor na carta.
- Álbuns futuros com pessoas usam personagens fictícios, sem rosto ou nome de pessoa real. Carros sem logo de montadora.
- Fonte e cores seguem o pacote de teste aprovado: fundo azul-noite, Barlow Condensed nos títulos, Inter no texto.

## Abordagens consideradas

| Abordagem | Como é | Por que não / por que sim |
|---|---|---|
| A. App web instalado na tela inicial | Página web salva como app, hospedada no GitHub Pages | Aviso de pack novo instável no Android; dados no navegador somem se limpar o Chrome |
| **B. Web empacotada como APK (Capacitor)** | Mesmo código web, gerado como APK pelo GitHub a cada versão | **Escolhida.** Aproveita o visual aprovado, tem notificação local e guarda os dados dentro do app |
| C. Nativo Android (Kotlin) | App escrito do zero para Android | Bem mais demorado, sem ganho perceptível para cartas, brilho e plástico |

## Raridades

| Raridade | Moldura | Foto | Efeito |
|---|---|---|---|
| Comum | prata | preto e branco | nenhum |
| Rara | azul | colorida | nenhum |
| Épica | roxa | colorida | reflexo de luz passando |
| Lendária | dourada, mais grossa | colorida | reflexo dourado; brilho ao virar |
| Holográfica | arco-íris em movimento | colorida com efeito holográfico | brilho colorido ao virar |

## Carta

De cima para baixo: faixa na cor da raridade com o número da carta no álbum (ex.: 041/080), foto ocupando metade da carta com o crédito pequeno sobre a imagem, nome, lugar e descrição de até 2 linhas. Sem o nome da raridade escrito.

## Packs

| Pack | Cartas | Garantia | Como ganha |
|---|---|---|---|
| Azul-escuro | 3 | nenhuma | ao longo do dia (85% dos packs do dia) |
| Prata | 3 | 1 rara ou melhor | ao longo do dia (15% dos packs do dia) |
| Roxo | 4 | 1 épica ou melhor | sequência de 3 dias |
| Dourado | 5 | 1 lendária ou melhor | sequência de 7 dias |
| Arco-íris | 5 | 1 holográfica | sequência de 30 dias |

Chance de cada carta comum do pack (posições sem garantia), igual para todos os packs:

| Comum | Rara | Épica | Lendária | Holográfica |
|---|---|---|---|---|
| 70% | 22% | 6% | 1,7% | 0,3% |

Chance da posição garantida:

| Pack | Rara | Épica | Lendária | Holográfica |
|---|---|---|---|---|
| Prata | 75% | 18% | 5,5% | 1,5% |
| Roxo | — | 85% | 12% | 3% |
| Dourado | — | — | 95% | 5% |
| Arco-íris | — | — | — | 100% |

Dentro de uma raridade, a carta é sorteada entre as cartas daquela raridade no álbum. O mesmo pack não traz a mesma carta 2 vezes. Todas as chances ficam num arquivo de configuração para ajuste.

## Coleta e sequência

- Um pack novo chega a cada 4 horas. Até 3 ficam esperando coleta; a partir daí, deixam de chegar até você coletar.
- Pack coletado vai para "Guardados", sem limite. Abre quando quiser.
- Notificação no celular quando um pack chega, com opção de desligar.
- Um dia conta para a sequência quando você coleta ao menos 1 pack nele.
- Barra de sequência: dia 3 dá pack Roxo, dia 7 dá Dourado, dia 30 dá Arco-íris. Depois do dia 30, a barra recomeça do dia 1.
- Faltar um dia pausa a barra, sem zerar.

## Modo matar ansiedade

- Chave liga/desliga na aba Coletar.
- Ligado, permite abrir packs Azul-escuro, Prata e Roxo sem limite, com as mesmas chances dos packs normais.
- Nada do que sai no modo entra no álbum, nem holográfica. As cartas vão para o montinho de bater com a marca "modo".
- Contador visível de packs abertos no modo no dia.

## Abertura do pack

1. Pack na tela com plástico brilhante; o reflexo se move ao inclinar o celular ou arrastar o dedo.
2. Você arrasta o dedo pela borda de cima para rasgar.
3. O pack treme e brilha conforme a melhor carta: sem brilho se a melhor for comum ou rara, roxo se for épica, dourado se for lendária ou holográfica. A holográfica não é revelada nessa etapa.
4. As cartas aparecem viradas para baixo, da pior para a melhor.
5. Cada toque vira uma carta. Rara para cima brilha na própria cor antes de virar; a holográfica brilha em arco-íris. Comum vira na hora.
6. Carta nova entra no álbum com selo "nova". Repetida mostra "repetida" e vai para o montinho de bater.

## Aba Álbum

- Uma página por coleção, com contador (ex.: 23/80) e contagem por raridade.
- Grade com todas as cartas. Faltantes aparecem como silhueta escura com o número.
- Toque abre a carta em tamanho grande.
- Montinho de bater: pilha com as repetidas e as cartas do modo, com contador por carta (ex.: x3).

## Primeiro álbum: Cidades

80 cartas de lugares famosos do Brasil e do mundo, com foto do Wikimedia Commons, nome, cidade e país, descrição curta e crédito.

| Comum | Rara | Épica | Lendária | Holográfica |
|---|---|---|---|---|
| 44 | 20 | 10 | 4 | 2 |

## Dados e versões

- Coleção, packs guardados, sequência e montinho ficam salvos no próprio app.
- Botão de backup gera um arquivo com a coleção; botão de restaurar lê esse arquivo.
- Atualizar o APK mantém os dados.

## Construção

- Código web com Capacitor, num repositório no GitHub do Samuel.
- A cada versão, o GitHub gera o APK automaticamente e publica para download.
- Fotos baixadas do Wikimedia Commons em tamanho reduzido e incluídas no app.

## Decisões do construtor

- Organização do código, formato do arquivo de configuração e do backup.
- Detalhes de animação (tempos, curvas) dentro do que o pacote de teste já mostrou.
- Ícone e tela de abertura do app.
- Escolha das 80 cartas de Cidades e das fotos, respeitando a distribuição por raridade.
