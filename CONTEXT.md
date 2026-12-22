# Ajedrez 960

Generador de posiciones iniciales de Chess960: permite elegir una posición o sortearla y ver cómo se colocan las piezas.

## Language

**Chess960**:
Variante del ajedrez en la que las piezas de la primera fila empiezan en una de 960 colocaciones válidas.
_Avoid_: Fischer Random, Freestyle Chess, ajedrez aleatorio

**Posición inicial**:
Una de las 960 colocaciones válidas: alfiles en casillas de distinto color y rey entre las dos torres. Las negras son siempre el reflejo de las blancas. Puede abreviarse como «posición».
_Avoid_: Apertura, configuración, disposición

**Número de posición**:
Entero de 0 a 959 que identifica una única posición inicial según la numeración de Scharnagl.
_Avoid_: ID, índice, código, SP-ID

**Posición clásica**:
La posición inicial del ajedrez tradicional, `RNBQKBNR`, con número de posición 518.
_Avoid_: Posición normal, posición estándar

**Notación de la posición**:
Las ocho piezas de la primera fila de las blancas, de la columna a a la h, con iniciales inglesas (K, Q, R, B, N).
_Avoid_: Código, cadena

**FEN**:
Descripción textual estándar de una posición completa de ajedrez, que otras herramientas pueden importar.

**Sorteo**:
Elección al azar de una posición inicial, con igual probabilidad para todas salvo la que ya se está mostrando, que queda excluida.
_Avoid_: Generación, barajado

**Orientación**:
Bando desde cuyo lado se ve el tablero: blancas o negras. No altera la posición inicial.
_Avoid_: Vista, perspectiva

**Enroque corto**:
Enroque con la torre situada a la derecha del rey, vista desde las blancas. El rey acaba en la columna g y la torre en la f, sea cual sea la posición inicial.
_Avoid_: Enroque de rey, enroque del lado h, O-O

**Enroque largo**:
Enroque con la torre situada a la izquierda del rey, vista desde las blancas. El rey acaba en la columna c y la torre en la d, sea cual sea la posición inicial.
_Avoid_: Enroque de dama, enroque del lado a, O-O-O
