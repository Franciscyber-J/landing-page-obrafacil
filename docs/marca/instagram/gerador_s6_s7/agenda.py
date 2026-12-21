# Agenda das semanas 6 e 7 (stories: 1x Instagram e 1x Facebook; posts: IG + FB).
CG = 'Começar grátis'; VP = 'Ver os planos'; BK = 'Mandar BLACK no direct'

LEG = {
'f6_c': """O diário de obra ficou mais rápido: veja o que mudou na versão 2.0.5 do ObraFácil, uma novidade por tela.

1. A lista do diário ganhou visual novo: cada dia mostra a data, o clima, as fotos e se teve observações.
2. No Novo RDO, cada parte preenchida ganha um sinal de pronto, e o app leva você ao que falta.
3. O lembrete do diário chega perto da hora em que você costuma fazer o RDO, no máximo um por dia.
4. Lembretes com prioridade Baixa, Média e Alta.
5. Fotos guardadas no celular: abrem mais rápido e gastam menos internet.

Já usa o app? Atualize pela loja. Ainda não usa? Comece grátis, sem cartão de crédito, e use 30 dias para conhecer. O link está na bio.

#diariodeobra #gestaodeobras #rdo #construcaocivil #engenhariacivil""",
'f6_p2': """Feliz Natal!

A equipe do ObraFácil deseja a você, à sua equipe e à sua família um Natal de paz e descanso.

Obrigado por confiar o diário das suas obras ao ObraFácil neste ano.

#feliznatal #gestaodeobras #construcaocivil #engenhariacivil #obra""",
'f6_p3': """Relatório com a cara da sua empresa: no ObraFácil, você vê como a logo e o rodapé saem no PDF antes de gerar.

Abra o Perfil → Marca nos relatórios. O cartão Como sai no seu PDF desenha a primeira página e muda na hora enquanto você troca a logo e escreve o rodapé, com até 80 caracteres.

A logo vai no cabeçalho de todos os relatórios PDF, na capa do Dossiê da obra e no Portal do Cliente.

A Marca nos relatórios é do plano PRO. Salve este post e envie para quem cuida dos relatórios da obra.

#gestaodeobras #rdo #diariodeobra #construtora #engenhariacivil""",
'f7_c': """Planeje a gestão de obras de 2027 em 5 passos, do cronograma ao primeiro diário de obra.

1. Crie as etapas da obra, com o valor planejado, o início e o fim previstos.
2. Divida as etapas grandes em sub-etapas com peso: com o Microgerenciamento avançado, o progresso da etapa é calculado sozinho.
3. Acompanhe o progresso de cada etapa e as sub-etapas atrasadas.
4. Marque as datas importantes com lembretes, com prioridade e alarme.
5. Registre cada dia no diário de obra: clima, atividades, equipe e fotos, até sem internet.

Comece grátis, sem cartão de crédito, e use 30 dias para conhecer. O link está na bio.

#gestaodeobras #cronogramadeobra #diariodeobra #construcaocivil #engenhariacivil""",
'f7_p2': """Feliz 2027!

Que cada obra do ano novo saia do papel no prazo e bem registrada.

Obrigado por estar com a gente em 2026. Boas festas para você, sua equipe e sua família.

#felizanonovo #gestaodeobras #construcaocivil #engenhariacivil #obra""",
'f7_p3': """Voltou do recesso? Na gestão de obras do ObraFácil, a obra volta para Em Andamento em um toque.

Se você marcou a obra como Paralisada no recesso, o app pergunta antes de você lançar algo novo: toque em Retomar a obra e pronto.

Com a obra Paralisada, o engenheiro e a equipe só veem. Com a obra Em Andamento, todos voltam a registrar o diário de obra, as fotos e as compras.

Bom retorno! Comece grátis, sem cartão de crédito, pelo link na bio.

#gestaodeobras #diariodeobra #construcaocivil #engenhariacivil #obra""",
}

C6 = [f'f6_c{i}' for i in range(1, 8)]
C7 = [f'f7_c{i}' for i in range(1, 8)]

SEMANAS = [
 ('Semana 6', 'terça 22/12 a segunda 28/12 · Natal e recesso', 'semana6', [
  ('ter 22/12', [('06:30', ['s6_01', 's6_02'], ''), ('12:05', ['s6_03', 's6_04'], ''), ('19:30', ['s6_05'], CG), ('19:35', ['b2'], BK)],
                [('12:00', C6, 'f6_c', 'Carrossel: o que mudou no diário (2.0.5)')]),
  ('qua 23/12', [('06:30', ['s6_06', 's6_07'], ''), ('12:00', ['s6_08', 's6_09'], ''), ('19:30', ['s6_10'], VP)], []),
  ('qui 24/12', [('06:30', ['s6_11', 's6_12'], ''), ('12:00', ['s6_13'], ''), ('19:30', ['s6_14'], '')],
                [('18:00', ['f6_p2'], 'f6_p2', 'Feliz Natal')]),
  ('sex 25/12 · Natal', [('10:00', ['s6_15'], '')], []),
  ('sáb 26/12', [('08:00', ['s6_16', 's6_17'], CG), ('08:05', ['b1'], BK)], []),
  ('dom 27/12', [('10:00', ['s6_18'], CG)], []),
  ('seg 28/12', [('06:30', ['s6_19', 's6_20'], ''), ('12:05', ['s6_21', 's6_22'], ''), ('19:30', ['s6_23'], CG), ('19:35', ['b2'], BK)],
                [('12:00', ['f6_p3'], 'f6_p3', 'Sua logo no PDF, antes de gerar')]),
 ]),
 ('Semana 7', 'terça 29/12 a segunda 04/01 · Ano Novo e volta ao canteiro', 'semana7', [
  ('ter 29/12', [('06:30', ['s7_01', 's7_02'], ''), ('12:05', ['s7_03', 's7_04'], ''), ('19:30', ['s7_05'], CG), ('19:35', ['b1'], BK)],
                [('12:00', C7, 'f7_c', 'Carrossel: a obra de 2027 em 5 passos')]),
  ('qua 30/12', [('06:30', ['s7_06', 's7_07'], ''), ('12:00', ['s7_08', 's7_09'], ''), ('19:30', ['s7_10'], VP)], []),
  ('qui 31/12', [('06:30', ['s7_11', 's7_12'], ''), ('12:00', ['s7_13'], ''), ('19:30', ['s7_14'], '')],
                [('18:00', ['f7_p2'], 'f7_p2', 'Feliz 2027')]),
  ('sex 01/01 · Ano Novo', [('10:00', ['s7_15'], '')], []),
  ('sáb 02/01', [('08:00', ['s7_16', 's7_17'], CG), ('08:05', ['b2'], BK)], []),
  ('dom 03/01', [('10:00', ['s7_18'], CG)], []),
  ('seg 04/01', [('06:30', ['s7_19', 's7_20'], ''), ('12:05', ['s7_21', 's7_22'], ''), ('19:30', ['s7_23'], CG), ('19:35', ['b1'], BK)],
                [('12:00', ['f7_p3'], 'f7_p3', 'Voltou do recesso? Retome a obra')]),
 ]),
]
