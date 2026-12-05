-- =====================================================================
--  UniFECAF Flix - Script do banco de dados (MySQL 8)
--  Cria o banco, a tabela de filmes e insere o acervo inicial.
--  Como executar:  mysql -u root -p < database/script_unifecaf_flix.sql
--  (ou abra este arquivo no MySQL Workbench e clique em "Execute")
-- =====================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS db_controle_filmes
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_controle_filmes;

-- Recria a tabela do zero para o script poder ser executado quantas vezes for preciso.
DROP TABLE IF EXISTS tbl_filme;

CREATE TABLE tbl_filme (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome              VARCHAR(80)  NOT NULL,
  sinopse           TEXT         NOT NULL,
  duracao           TIME         NOT NULL,
  data_lancamento   DATE         NOT NULL,
  data_relancamento DATE         NULL,
  foto_capa         VARCHAR(200) NULL,
  valor_unitario    DECIMAL(6,2) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO tbl_filme
  (nome, sinopse, duracao, data_lancamento, data_relancamento, foto_capa, valor_unitario)
VALUES
('O Rei Leão',
 'Simba, um jovem leão herdeiro do trono, foge depois de uma tragédia e cresce longe de casa. Com a ajuda de amigos inesquecíveis, ele precisa decidir se enfrenta o passado para reconquistar o seu lugar na Terra do Reino.',
 '01:28:00', '1994-06-15', '2011-09-16', '/capas/o-rei-leao.svg', 9.90),

('Matrix',
 'Um programador descobre que a realidade em que vive é uma simulação criada por máquinas. Recrutado por um grupo de rebeldes, ele passa a lutar para libertar a humanidade.',
 '02:16:00', '1999-03-31', NULL, '/capas/matrix.svg', 12.90),

('Cidade de Deus',
 'Dois jovens crescem em uma comunidade do Rio de Janeiro e seguem caminhos opostos: um sonha em ser fotógrafo, o outro se torna chefe do tráfico. Uma história intensa sobre escolhas e sobrevivência.',
 '02:10:00', '2002-08-30', NULL, '/capas/cidade-de-deus.svg', 11.90),

('Central do Brasil',
 'Uma ex-professora que escreve cartas para analfabetos em uma estação do Rio de Janeiro atravessa o país ao lado de um menino em busca do pai dele. A viagem muda a vida dos dois.',
 '01:53:00', '1998-04-03', NULL, '/capas/central-do-brasil.svg', 9.90),

('Interestelar',
 'Com a Terra à beira do colapso, um ex-piloto lidera uma missão através de um buraco de minhoca em busca de um novo lar para a humanidade, enquanto deixa a família para trás.',
 '02:49:00', '2014-11-05', NULL, '/capas/interestelar.svg', 14.90),

('Toy Story',
 'Os brinquedos de Andy ganham vida quando ninguém está olhando. A rivalidade entre o caubói Woody e o astronauta Buzz Lightyear vira uma grande amizade quando os dois se perdem longe de casa.',
 '01:21:00', '1995-11-22', '2009-10-02', '/capas/toy-story.svg', 9.90),

('Clube da Luta',
 'Um funcionário insatisfeito com a rotina conhece um vendedor carismático e, juntos, os dois criam um clube secreto de lutas que logo foge do controle.',
 '02:19:00', '1999-10-15', NULL, '/capas/clube-da-luta.svg', 12.90),

('O Auto da Compadecida',
 'João Grilo e Chicó, dois amigos espertos do sertão nordestino, vivem de pequenos golpes e inventam histórias para sobreviver. Quando as confusões chegam ao julgamento final, só a fé e muito humor podem salvá-los.',
 '01:44:00', '2000-09-15', NULL, '/capas/o-auto-da-compadecida.svg', 9.90),

('Jurassic Park',
 'Em uma ilha remota, um parque temático reúne dinossauros recriados em laboratório. Quando os sistemas de segurança falham, visitantes e cientistas precisam lutar para escapar com vida.',
 '02:07:00', '1993-06-11', '2013-04-05', '/capas/jurassic-park.svg', 11.90),

('Os Incríveis',
 'Uma família de super-heróis aposentados tenta viver uma vida comum nos subúrbios, até que uma nova ameaça obriga todos a voltar à ação, juntos.',
 '01:55:00', '2004-11-05', NULL, '/capas/os-incriveis.svg', 10.90),

('Tropa de Elite',
 'Capitão do BOPE no Rio de Janeiro, Nascimento procura um sucessor enquanto enfrenta a violência das favelas e os dilemas de uma guerra que parece não ter fim.',
 '01:55:00', '2007-10-05', NULL, '/capas/tropa-de-elite.svg', 11.90),

('De Volta para o Futuro',
 'Marty McFly viaja ao passado em uma máquina do tempo criada pelo excêntrico Doc Brown e precisa garantir que os pais dele se apaixonem para não apagar a própria existência.',
 '01:56:00', '1985-07-03', NULL, '/capas/de-volta-para-o-futuro.svg', 9.90),

('O Senhor dos Anéis: A Sociedade do Anel',
 'O jovem hobbit Frodo recebe a missão de destruir um anel poderoso e, ao lado de uma sociedade de heróis de povos diferentes, parte em uma jornada perigosa pela Terra-média.',
 '02:58:00', '2001-12-19', NULL, '/capas/o-senhor-dos-aneis.svg', 13.90),

('Parasita',
 'Uma família pobre se infiltra, um a um, na casa de uma família rica com planos bem calculados. Mas tudo sai do controle quando um segredo vem à tona.',
 '02:12:00', '2019-05-30', NULL, '/capas/parasita.svg', 12.90),

('Shrek',
 'Um ogro mal-humorado que só queria paz no pântano é obrigado a resgatar uma princesa com a ajuda de um burro tagarela, e acaba descobrindo que contos de fadas nem sempre seguem o roteiro.',
 '01:30:00', '2001-05-18', NULL, '/capas/shrek.svg', 9.90);
