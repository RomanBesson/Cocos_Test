import { _decorator, CCInteger, Component, Node, instantiate, Prefab, Vec3 } from 'cc';
import { BLOCK_SIZE, PlayerController } from './PlayerController';
const { ccclass, property } = _decorator;

enum BlockType {
    BT_NONE,
    BT_STONE,
};

enum GameState {
    GS_INIT,
    GS_PLAYING,
    GS_END,
};

@ccclass('GameManager')
export class GameManager extends Component {
    //#region Fields
    //生成的陆地的预制体
    @property({ type: Prefab })
    public boxPrefab: Prefab | null = null;
    //陆地信息
    @property({ type: CCInteger })
    public roadLength: number = 50;
    private _road: BlockType[] = [];
    // 开始的 UI
    @property({ type: Node })
    public startMenu: Node | null = null;
    // 角色控制器
    @property({ type: PlayerController })
    public playerCtrl: PlayerController | null = null;
    //#endregion

    //#region Cocos Functions
    start() {
        this.setCurState(GameState.GS_INIT);
        this.playerCtrl.node.on('JumpEnd',this.onJumpOnceEnd,this);
    }

    update(deltaTime: number) {

    }
    //#endregion

    //#region Functions
    setCurState(value: GameState) {
        switch (value) {
            case GameState.GS_INIT:
                this.init();
                break;
            case GameState.GS_PLAYING:
                this.gamePlay();
                break;
            case GameState.GS_END:
                break;
        }
    }

    init() {
        if (this.startMenu) this.startMenu.active = true;
        this.generateRoad();
        if (this.playerCtrl) {
            this.playerCtrl.setInputActive(false);
            this.playerCtrl.node.setPosition(Vec3.ZERO);
            this.playerCtrl.reset();
        }
    }

    gamePlay() {
        if (this.startMenu) this.startMenu.active = false;
        setTimeout(() => {
            if(this.playerCtrl) this.playerCtrl.setInputActive(true);
        }, 0.1);
    }

    generateRoad() {
        //清理上一轮
        this.node.removeAllChildren();
        this._road = [];
        this._road.push(BlockType.BT_STONE);

        //记录生成的石头序列
        for (let i = 1; i < this.roadLength; i++) {
            if (this._road[i - 1] == BlockType.BT_NONE) {
                this._road.push(BlockType.BT_STONE);
            } else {
                this._road.push(Math.floor(Math.random() * 2));
            }
        }

        //生成地形
        for (let i = 0; i < this._road.length; i++) {
            let block: Node | null = this.spawnBlockByType(this._road[i]);
            if (block) {
                this.node.addChild(block);
                block.setPosition(i * BLOCK_SIZE, 0, 0);
            }
        }
    }

    spawnBlockByType(type: BlockType) {
        if (!this.boxPrefab) return null;

        let block: Node | null = null;
        switch (type) {
            case BlockType.BT_STONE:
                block = instantiate(this.boxPrefab);
                break;
        }
        return block;
    }

    onStartButtonClicked() {
        this.setCurState(GameState.GS_PLAYING);
    }

    onJumpOnceEnd(stockIndex:number){
        this.checkGameOver(stockIndex);
    }

    checkGameOver(stockIndex:number){
        if(stockIndex<this.roadLength){
            if(this._road[stockIndex]==BlockType.BT_NONE){
                //掉落到空隙里，游戏结束
                this.setCurState(GameState.GS_INIT);
            }
        }
        else{
            //跳完所有格子游戏结束
            this.setCurState(GameState.GS_INIT);
        }
    }
    //#endregion
}


