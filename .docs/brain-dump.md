Projeto em janela unica de um chat, onde consigo enviar mensagens como usuario e como bot (atravez de um toggle)

Projeto feito com react + vite + typescript + tailwind

estrutura de exemplo
- src
    |
    -types (usar type ao invez de interface)
    -components (onde ficaram todos os componentes)
    -services (caso precise fazer consultas em fontes externas, eu direi quando usar)

armazenar o estado em um array (sem percistencia por hora)

## Aspectos visuais

A cor de fundo deve ser um cinza amarronzado

o projeto, chat + historico, deve ser um card com largura maxima 2xl, centralizado na tela

o input (textArea) deve ficar na parte inferior, com altura de acordo com a mensagem, com um botao de enviar que deve estar desabilitado caso nao houver mensagem, e um toggle para alternar entre usuario e bot, usuario envia as mensagens que aparecem no historico do lado direito, caso o toggle estiver na opçao bot, adicione uma borda ao input de texto e as mensagens devem aparecer do lado esquerdo