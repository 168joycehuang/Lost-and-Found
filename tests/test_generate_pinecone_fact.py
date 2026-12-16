import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts.generate_pinecone_fact import FACTS, write_random_fact


class GeneratePineconeFactTests(unittest.TestCase):
    def test_writes_a_selected_fact_as_utf8_json(self):
        selected = FACTS[0]
        with tempfile.TemporaryDirectory() as temp_dir:
            output_path = Path(temp_dir) / "nested" / "fact.json"
            with patch("scripts.generate_pinecone_fact.random.SystemRandom") as system_random:
                system_random.return_value.choice.return_value = selected
                result = write_random_fact(output_path)

            self.assertEqual(result, selected)
            self.assertEqual(json.loads(output_path.read_text(encoding="utf-8")), selected)


if __name__ == "__main__":
    unittest.main()
