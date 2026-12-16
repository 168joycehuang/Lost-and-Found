import json
from pathlib import Path


FACTS = (
    "松果其實不是果實，而是裸子植物的木質雌毬果，種子直接夾在鱗片裡而非包在果肉中。",
    "同一棵松樹上有分公母，地上撿到硬邦邦的是母松果，公松果體積小又軟且散完花粉就會枯萎掉落。",
    "松果成熟且細胞死亡後仍像天然濕度計一樣，能靠雙層纖維的吸水差異在晴天張開、雨天閉合。",
    "建築師模仿松果的吸濕開合原理，設計出不用插電就能自動調節通風與遮雨的建築外牆。",
    "松果底部的順、逆時針鱗片螺旋數量，幾乎總是費氏數列中的相鄰數字。",
    "扭葉松等樹種的松果被樹脂封死，必須靠森林大火的高溫融化樹脂才能打開並釋放種子。",
    "料理中常見的高價堅果「松子」，正是從特定松樹的松果鱗片裡一顆顆剝出來的種子。",
    "松果種子基部連著薄翅，鱗片張開時能像微型竹蜻蜓一樣旋轉滑翔並隨風遠播。",
    "大腦深處調節生理時鐘的內分泌腺「松果體」，正是因為長得像松果而被古希臘人命名。",
    "加州庫爾特松的松果重達 4.5 至 5 公斤，因高空砸傷風險極高而被當地稱為「寡婦製造者」。",
)
OUTPUT_PATH = Path(__file__).resolve().parents[1] / "frontend" / "pinecone-fact.json"


def write_facts(output_path: Path = OUTPUT_PATH) -> dict[str, list[str]]:
    data = {"facts": list(FACTS)}
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return data


if __name__ == "__main__":
    write_facts()
