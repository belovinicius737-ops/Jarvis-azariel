# IDEIAS.md — J.A.R.V.I.S. v6 / Azariel

Lista de ideias para o projeto, sem repetir. Organizadas por categoria. O usuário escolhe o que implementar. Meta: até 1000 ideias.

## Diagnóstico (jarvis doutor)
1. Verificar versão do Python no Termux
2. Verificar versão do Node.js no Termux
3. Verificar se server.py inicia sem erro
4. Verificar porta do servidor (qual porta está em uso)
5. Verificar se .env existe e tem GROQ_API_KEY
6. Verificar se ponte/ tem node_modules instalado
7. Verificar permissões de armazenamento do Termux
8. Testar câmera via MediaPipe no navegador
9. Testar microfone via Web Audio API
10. Testar conexão com a ponte do WhatsApp
11. Verificar se termux-api está instalado (termux-battery-status etc.)
12. Verificar se app-android/ pode ser compilado
13. Verificar se GitHub Actions para APK existe e funciona

## Arquivos e imagens
14. Botão para anexar arquivo no chat
15. Listar conteúdo de ZIP anexado
16. Ler arquivo de texto dentro do ZIP
17. Detectar index.html dentro de ZIP e fazer prévia
18. Bloquear caminho com ".." (path traversal)
19. Limitar tamanho do ZIP descompactado
20. Não executar arquivo anexado sem pedido do usuário
21. Suporte a PDF (ler texto)
22. Suporte a DOCX (ler texto)
23. Suporte a XLSX (ler tabelas)
24. Suporte a CSV (ler dados)
25. Suporte a MD/JSON/HTML/CSS/JS/PY (ler como texto)
26. Suporte a imagens (exibir no chat)
27. ZIP dentro de ZIP (extrair recursivamente com limite)
28. Dividir texto enorme em partes no disco
29. SQLite FTS5 para busca em textos grandes
30. Resumos retomáveis de texto longo
31. Remover corte de 4000 caracteres
32. Remover limite de 64 KB
33. Respeitar limite de tokens da Groq
34. Reduzir imagem antes de enviar para a Groq
35. Configurar modelo de visão (qwen/qwen3.8-27b ou outro)
36. Escolher modelo de visão nas configurações
37. Visualizar anexo antes de enviar
38. Baixar arquivo gerado pelo servidor

## Personalidade e mente
39. Humor seco e sarcasmo leve nas respostas
40. Lealdade ao usuário (sempre coloca o usuário em primeiro)
41. Curiosidade (faz perguntas de volta)
42. Opinião própria (discorda com respeito quando necessário)
43. Admitir erro quando estiver errado
44. Dizer quando não sabe algo
45. Ser sério em assuntos sérios
46. Ajuste de nível de humor (configurável)
47. Lembrar piadas internas do usuário
48. Filosofia nas respostas quando apropriado
49. Camada de reflexo (resposta rápida)
50. Camada de raciocínio (pensar antes de responder)
51. Camada de planejamento (planos de múltiplos passos)
52. Camada de autocrítica (revisar própria resposta)
53. Camada de checagem de fontes (verificar informações)
54. Memória curta (conversa atual)
55. Memória longa (fatos salvos sobre o usuário)
56. Memória de habilidades (o que o Jarvis sabe fazer)
57. Ver e apagar memória (controle do usuário)
58. Reflexão diária (resumo do dia)
59. Iniciativa com horário de silêncio (não incomodar à noite)
60. Método socrático (fazer perguntas em vez de dar resposta)
61. Estoicismo (conselhos baseados em estoicismo)
62. Múltiplas escolas de filosofia
63. Advogado do diabo (argumentar contra própria posição)
64. Ética antes de agir (não fazer algo duvidoso)

## WhatsApp
65. Pareamento por código QR
66. Reconexão automática se cair
67. Contatos desligados por padrão (privacidade)
68. Sem grupos (apenas contatos individuais)
69. Limite de mensagens por hora (anti-spam)
70. Botão de pausa na ponte
71. Comandos só do número principal do usuário
72. Mostrar quem enviou a mensagem
73. Resumir mensagem recebida
74. Perguntar "posso responder?" antes de enviar
75. Rascunho do jeito que o usuário escreveria
76. Enviar, editar, 3 versões ou ignorar
77. Nada sai sem o sim do usuário
78. Aprender gírias por contato
79. Aprender risadas por contato
80. Aprender emojis por contato
81. Salvar minhas respostas como aprendizado
82. Salvar correções do usuário
83. Exportar aprendizado em .txt
84. Ver o que foi aprendido
85. Apagar o que foi aprendido
86. Pendências de resposta
87. Resumo do que perdi enquanto estava offline
88. Busca nas mensagens do WhatsApp
89. Agendamento de mensagens
90. Enviar áudios
91. Enviar fotos
92. Alerta de golpe (detectar mensagens suspeitas)

## Azariel (modo supremo)
93. Ativação por voz ("Azariel")
94. Ativação por botão na interface
95. Modo preto e branco (gravura)
96. Estilo pontilhado (stippling)
97. Elementos ASCII na interface
98. HUD tático (overlay militar)
99. Sons próprios do Azariel
100. Imagem aneis.jpg em publico/azariel/
101. Imagem serafim.jpg em publico/azariel/
102. Imagem anjo.jpg em publico/azariel/
103. Imagem olho.jpg (ASCII) em publico/azariel/
104. Imagem maos.jpg em publico/azariel/
105. Imagem toque.jpg em publico/azariel/
106. Pedir imagens que faltarem
107. Interface muda completamente ao ativar Azariel
108. Fundo muda completamente ao ativar Azariel
109. Animação de ativação: mão sobe, outras puxam o pulso
110. Resistência e tremor na animação de ativação
111. Partículas na animação de ativação
112. Tela afunda na ativação
113. Olho abre na ativação
114. Anéis giram na ativação
115. Serafim surge na ativação
116. Opção de pular animação
117. Animação inversa ao desativar (volta ao normal)
118. Olhos piscam cada um no seu tempo
119. Asas batem em camadas
120. Anéis giram em 3D
121. Olho central segue o dedo
122. Olho central segue o rosto (câmera)
123. Reage à voz (animação ao falar)
124. Sala: Comando
125. Sala: Radar
126. Sala: Missões
127. Sala: Minecraft
128. Sala: Arsenal
129. Sala: Oráculo
130. Sala: Tribunal
131. Sala: Confessionário (diário privado)
132. Sala: Biblioteca dos Filósofos
133. Sala: Sonhos
134. Sala: Observatório
135. Sala: Grimório
136. Missões: planejar passos
137. Missões: acompanhar progresso
138. Missões: marcar como concluída

## Hologramas (melhorias)
139. Árvore de partículas
140. Fios de luz nas mãos
141. Motor holográfico
142. Medidores holográficos
143. Foto como holograma
144. Mais partículas nos modelos existentes
145. Qualidade automática baseada em FPS
146. Explosão suave com nomes das peças
147. Montagem animada ao aparecer

## Sensores e Termux:API
148. Bateria via termux-battery-status
149. Rede via termux-wifi-connectioninfo
150. Movimento via sensores do celular
151. Microfone via termux-microphone
152. Luz via sensor de luz
153. Localização via GPS
154. Lanterna via termux-torch
155. Volume via termux-volume
156. TTS via termux-tts-speak

## Chat e conversa
157. Botão limpar conversa
158. Contador de caracteres no editor de código
159. Contador de linhas no editor de código
160. Tema de cores (âmbar/ciano/vermelho)
161. Exportar conversa
162. Renomear projeto
163. Exportar módulo em ZIP

## Segurança
164. Sanitizar injeção no WhatsApp
165. Reforçar CSP (Content Security Policy)
166. Verificar integridade de arquivos
167. Detetar aparelho novo na rede
168. Verificar portas abertas
169. Gerar QR Code
170. Cofre de senhas
171. Limpeza de dados antigos

## APK e deploy
172. Compilar APK via GitHub Actions
173. Testar APK no celular
174. Repositório GitHub privado para o APK

## Voz
175. Comando: lanterna
176. Comando: volume
177. Comando: bateria
178. Comando: abrir apps (via Android app/WebView)

## Sistema e backup
179. Botão BACKUP AGORA
180. Enviar backup ao GitHub
181. Importar ZIP de backup
182. Restaurar backup com verificação de caminho seguro
183. Desfazer alteração com checagem de tamanho

## Memória e agente
184. Fatos salvos sobre o usuário
185. Episódios de conversa
186. Objetivos do agente
187. Reflexão do agente sobre próprias ações

## Teclado holográfico
188. Layout ARCO
189. Layout DIVIDIDO
190. Layout CÓDIGO
191. Layout NUMÉRICO
192. Layout PLANO
193. Layout COMPACTO

## Ferramentas
194. Notas
195. Tarefas
196. Timer
197. Calculadora
198. Gerador de senhas

## Biblioteca
199. Snippets de código
200. Prompts salvos
201. Receitas
202. Notas pessoais

## Início (tela inicial)
203. Animação do reator na tela inicial
204. Telemetria na tela inicial

## Forja (criador de hologramas)
205. Geração de holograma por IA
206. Editor JSON de holograma
207. Meus hologramas salvos
208. Atribuir holograma aos dedos

## Código e projetos
209. Projetos salvos
210. Geração de código por IA
211. Editor de código com destaque

## WPP (WhatsApp UI)
212. Conexão com o WhatsApp
213. Lista de contatos
214. Fila de mensagens
215. Ajustes do WhatsApp

## Sensores UI
216. Tela de sensores com todos os dados do Termux:API

## Sistema UI
217. Chaves de acesso
218. Backup
219. Senha
220. Voz
221. Atualização
222. App
223. Sobre

---
*Lista aberta. Pode ser expandida até 1000 ideias. O usuário escolhe o que implementar em cada sessão.*
