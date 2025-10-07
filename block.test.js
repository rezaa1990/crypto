const Block = require("./block");
const { GENESIS_DATA, MINE_RATE } = require("./config");
const cryptoHash = require("./cryptohash");

describe("Block", () => {
  const timestamp = 2000;
  const lastHash = "foo-hash";
  const hash = "bar-hash";
  const data = ["blockchain", "data"];
  const difficulty = 1;
  const nonce = 1;

  const block = new Block({
    timestamp,
    lastHash,
    hash,
    data,
    difficulty,
    nonce,
  });

  it("has a timestamp, lastHash, hash, and data properties", () => {
    expect(block.timestamp).toEqual(timestamp);
    expect(block.lastHash).toEqual(lastHash);
    expect(block.hash).toEqual(hash);
    expect(block.data).toEqual(data);
    expect(block.difficulty).toEqual(difficulty);
    expect(block.nonce).toEqual(nonce);
  });

  describe("genesis()", () => {
    const genesisBlock = Block.genesis();
    it("returns a Block instance", () => {
      expect(genesisBlock instanceof Block).toEqual(true);
    });

    it("returns the genesis data", () => {
      expect(genesisBlock).toEqual(new Block(GENESIS_DATA));
    });
  });
  describe("mineBlock", () => {
    const lastBlock = Block.genesis();
    const data = "mined-data";
    const minedBlock = Block.mineBlock({ lastBlock, data });

    it("returns a block instance", () => {
      expect(minedBlock instanceof Block).toEqual(true);
    });

    it("sets the `lastHash` to the `hash` of the lastBlock", () => {
      expect(minedBlock.lastHash).toEqual(lastBlock.hash);
    });

    it("sets the `data`", () => {
      expect(minedBlock.data).toEqual(data);
    });

    it("sets the `timestamp`", () => {
      expect(minedBlock.timestamp).not.toEqual(undefined);
    });

    it("creates a SHA-256 hash based on proper inputs", () => {
      expect(minedBlock.hash).toEqual(
        cryptoHash(
          minedBlock.timestamp,
          lastBlock.hash,
          data,
          minedBlock.difficulty,
          minedBlock.nonce
        )
      );
    });
    it("sets a `hash` that matches the difficulty criteria", () => {
      expect(minedBlock.hash.substring(0, minedBlock.difficulty)).toEqual(
        "0".repeat(minedBlock.difficulty)
      );
    });
  });
  describe("adjustDifficulty", () => {
    let originalBlock;

    beforeEach(() => {
      originalBlock = new Block({
        timestamp: Date.now(),
        lastHash: "test-lastHash",
        hash: "test-hash",
        data: [],
        difficulty: 3,
        nonce: 0,
      });
    });

    it("raises the difficulty for a quickly mined block", () => {
      expect(
        Block.adjustDifficulty(
          originalBlock,
          originalBlock.timestamp + MINE_RATE - 100
        )
      ).toEqual(originalBlock.difficulty + 1);
    });

    it("lowers the difficulty for a slowly mined block", () => {
      expect(
        Block.adjustDifficulty(
          originalBlock,
          originalBlock.timestamp + MINE_RATE + 100
        )
      ).toEqual(originalBlock.difficulty - 1);
    });
  });
});
