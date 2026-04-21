//TESTS

(function () {
  // Helper assertion function - throws error if condition is false
  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  // Main test runner - collects and logs results
  function runTests() {
    const results = [];
    let pass = 0;
    let fail = 0;

    // Test definition helper
    function test(name, fn) {
      try {
        fn();
        results.push({ name, status: "PASS" });
        pass++;
      } catch (err) {
        results.push({ name, status: "FAIL", message: err.message });
        fail++;
      }
    }

    // DATA VALIDATION TESTS

    test("albums is a non-empty array", () => {
      assert(Array.isArray(albums), "albums must be an array");
      assert(albums.length > 0, "albums cannot be empty");
    });

    test("albums contain valid objects", () => {
      albums.forEach((a, i) => {
        assert(typeof a === "object", `album ${i} is not an object`);
      });
    });

    test("required fields exist", () => {
      const required = [
        "title",
        "artist",
        "year",
        "decade",
        "genre",
        "rating",
        "tracks",
        "cover",
        "description",
        "songs",
      ];

      albums.forEach((a) => {
        required.forEach((field) => {
          assert(field in a, `${a.title} missing ${field}`);
        });
      });
    });

    test("songs is nested array", () => {
      albums.forEach((a) => {
        assert(Array.isArray(a.songs), `${a.title} songs is not array`);
        assert(a.songs.length >= 5, `${a.title} needs ≥5 songs`);
      });
    });

    test("valid data types", () => {
      albums.forEach((a) => {
        assert(typeof a.title === "string", "invalid title");
        assert(typeof a.artist === "string", "invalid artist");
        assert(typeof a.year === "number", "invalid year");
        assert(typeof a.rating === "number", "invalid rating");
      });
    });

    test("rating range", () => {
      albums.forEach((a) => {
        assert(a.rating >= 0 && a.rating <= 10, `${a.title} rating out of range`);
      });
    });

    test("no duplicate album entries", () => {
      const seen = new Set();
      albums.forEach((a) => {
        const key = `${a.title}-${a.artist}`;
        assert(!seen.has(key), `duplicate: ${key}`);
        seen.add(key);
      });
    });

    // LOGIC FUNCTION TESTS

    test("getFilteredAlbums returns array", () => {
      const res = getFilteredAlbums();
      assert(Array.isArray(res), "not returning array");
    });

    test("search works", () => {
      const prev = searchQuery;
      searchQuery = "drake";

      const res = getFilteredAlbums();
      assert(
        res.every(
          (a) =>
            a.title.toLowerCase().includes("drake") ||
            a.artist.toLowerCase().includes("drake")
        ),
        "search broken"
      );

      searchQuery = prev;  // Restore original state
    });

    test("sorting works (rating-desc)", () => {
      const prev = activeSort;
      activeSort = "rating-desc";

      const res = getFilteredAlbums();
      // Verify descending order: each previous rating >= next rating
      for (let i = 1; i < res.length; i++) {
        assert(res[i - 1].rating >= res[i].rating, "sorting broken");
      }

      activeSort = prev;  // Restore original sort
    });

    // DOM ELEMENT TESTS

    test("core DOM elements exist", () => {
      const ids = [
        "card-container",
        "search-input",
        "genre-select",
        "sort-select",
        "tracks-modal",
      ];

      ids.forEach((id) => {
        assert(document.getElementById(id), `missing ${id}`);
      });
    });

    // TEST RESULTS OUTPUT

    console.group("🧪 Catalog Tests");

    results.forEach((r) => {
      if (r.status === "PASS") {
        console.log(`✅ ${r.name}`);
      } else {
        console.error(`❌ ${r.name}: ${r.message}`);
      }
    });

    console.log(`\nPassed: ${pass}`);
    console.log(`Failed: ${fail}`);

    console.groupEnd();
  }

  // Run tests automatically once the page is fully loaded
  window.addEventListener("load", runTests);
})();