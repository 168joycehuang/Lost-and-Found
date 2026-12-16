import json
import tempfile
import unittest
from pathlib import Path

from scripts.generate_pinecone_fact import FACTS, write_facts


class GeneratePineconeFactTests(unittest.TestCase):
    def test_writes_all_facts_without_numbering_as_utf8_json(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            output_path = Path(temp_dir) / "nested" / "fact.json"
            result = write_facts(output_path)

            self.assertEqual(len(result["facts"]), 10)
            self.assertEqual(result["facts"], list(FACTS))
            self.assertFalse(any(fact.split(". ", 1)[0].isdigit() for fact in result["facts"]))
            self.assertEqual(result, {"facts": list(FACTS)})
            self.assertEqual(json.loads(output_path.read_text(encoding="utf-8")), result)


if __name__ == "__main__":
    unittest.main()
