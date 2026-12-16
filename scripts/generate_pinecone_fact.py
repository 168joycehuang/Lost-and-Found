import json
import random
from pathlib import Path


FACTS = (
    {
        "title": "不是果實",
        "text": "松果是裸子植物的木質雌毬果，種子直接夾在鱗片裡而非包在果肉中。",
    },
    {
        "title": "有分公母",
        "text": "地上硬邦邦的是負責結果的母松果，公松果體積小又軟，散完花粉就會枯萎掉落。",
    },
    {
        "title": "天然濕度計",
        "text": "松果成熟細胞死亡後仍會靠雙層纖維的吸水差異，在晴天張開、雨天閉合。",
    },
    {
        "title": "建築仿生靈感",
        "text": "建築師模仿松果的吸濕開合原理，設計出不用插電就能自動調節通風與遮雨的建築外牆。",
    },
    {
        "title": "藏著費氏數列",
        "text": "松果底部的順、逆時針鱗片螺旋數量，幾乎總是費氏數列中的相鄰數字。",
    },
    {
        "title": "靠大火才打開",
        "text": "扭葉松等樹種的松果被樹脂封死，必須靠森林大火的高溫融化樹脂才能釋放種子。",
    },
    {
        "title": "松子就是它的種子",
        "text": "料理用的高價堅果「松子」，正是從特定松樹的松果鱗片裡一顆顆剝出來的種子。",
    },
    {
        "title": "種子自帶翅膀",
        "text": "松果種子基部連著薄翅，張開時能像微型竹蜻蜓一樣旋轉滑翔、隨風遠播。",
    },
    {
        "title": "松果體因它得名",
        "text": "大腦深處調節生理時鐘的內分泌腺「松果體」，正是因為長得像松果而被古希臘人命名。",
    },
    {
        "title": "最重可達 5 公斤",
        "text": "加州庫爾特松的松果重達 4.5 至 5 公斤，因砸傷風險極高而被當地稱為「寡婦製造者」。",
    },
)
OUTPUT_PATH = Path(__file__).resolve().parents[1] / "frontend" / "pinecone-fact.json"


def write_random_fact(output_path: Path = OUTPUT_PATH) -> dict[str, str]:
    fact = random.SystemRandom().choice(FACTS)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(fact, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return fact


if __name__ == "__main__":
    write_random_fact()
