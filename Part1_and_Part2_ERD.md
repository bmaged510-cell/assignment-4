# Part 1: ERD Diagram — Musicana Records (3 Grade)

## Entities and Attributes

| Entity | Attributes | Key |
|---|---|---|
| **MUSICIAN** | MusicianID, Name, Street, City, Phone | PK: MusicianID |
| **INSTRUMENT** | InstrumentName, MusicalKey | PK: InstrumentName |
| **ALBUM** | AlbumID, Title, CopyrightDate | PK: AlbumID |
| **SONG** | SongTitle, Author | PK: SongTitle |

> Note: "Address" is a composite attribute → split into **Street** and **City**.

## Relationships and Cardinalities

| Relationship | Between | Cardinality | Notes |
|---|---|---|---|
| **PLAYS** | MUSICIAN ↔ INSTRUMENT | **M : N** | a musician plays several instruments, an instrument is played by several musicians → needs its own junction table |
| **CONTAINS** | ALBUM ↔ SONG | **1 : N** | an album has many songs, but a song belongs to only one album |
| **PERFORMS** | MUSICIAN ↔ SONG | **M : N** | a song is performed by 1-or-more musicians, a musician performs many songs |
| **PRODUCES** | MUSICIAN (as Producer) ↔ ALBUM | **1 : N** | one musician produces many albums, but each album has exactly one producer |

## ERD Description (text form — draw this in draw.io / Lucidchart / MySQL Workbench)

```
MUSICIAN (MusicianID PK, Name, Street, City, Phone)
      │
      ├── M:N ── PLAYS ── M:N ── INSTRUMENT (InstrumentName PK, MusicalKey)
      │
      ├── M:N ── PERFORMS ── M:N ── SONG (SongTitle PK, Author)
      │                                  │
      │                              1:N │  CONTAINS
      │                                  │
      └── 1:N ── PRODUCES ──────────  ALBUM (AlbumID PK, Title, CopyrightDate)
```

- MUSICIAN —(plays, M:N)— INSTRUMENT
- MUSICIAN —(performs, M:N)— SONG
- ALBUM —(contains, 1:N)— SONG
- MUSICIAN —(produces, 1:N, as "Producer" role)— ALBUM

---

# Part 2: Schema Mapping (2 Grade)

Given ERD: `User (id PK, firstName, lastName, userName, phone, email, role, password) —1:N (Own)— Product (id PK, name, price, stock, isDeleted)`

Since the relationship **Own** is **1 (User) : N (Product)**, we push the foreign key to the "many" side (Product) — **no separate junction table is needed**.

## Resulting Relational Schema

```sql
User (
    id          INT PRIMARY KEY,
    firstName   VARCHAR(50),
    lastName    VARCHAR(50),
    userName    VARCHAR(50),
    phone       VARCHAR(20),
    email       VARCHAR(100) UNIQUE,
    role        VARCHAR(20),
    password    VARCHAR(255)
)

Product (
    id          INT PRIMARY KEY,
    name        VARCHAR(100),
    price       DECIMAL(10,2),
    stock       INT,
    isDeleted   BOOLEAN,
    userId      INT,                       
    FOREIGN KEY (userId) REFERENCES User(id)
)
```

**Why no junction table?** A junction (bridge) table is only needed for **M:N** relationships. Here the relationship is **1:N** (one User owns many Products, one Product belongs to one User), so the FK `userId` on the `Product` table alone captures the relationship — that's the standard mapping rule for 1:N relationships.
