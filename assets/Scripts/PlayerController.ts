import { _decorator, Component, Animation, EventMouse, Input, input, Node, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

export const BLOCK_SIZE = 40;

@ccclass('PlayerController')
export class PlayerController extends Component {
    //#region Fields
    //角色是否在跳跃
    private _startJump: boolean = false;
    //跳跃的步数
    private _jumpStep: number = 0;
    //已经跳跃了多久
    private _curJumpTime: number = 0;
    //完成完整跳跃的时间
    private _jumpTime: number = 0.1;
    //跳跃的移动速度
    private _curJumpSpeed: number = 0;
    //当前位置
    private _curPos: Vec3 = new Vec3();
    //位移
    private _deltaPos: Vec3 = new Vec3(0, 0, 0);
    //最终位置
    private _targetPos: Vec3 = new Vec3();
    @property(Animation)
    BodyAnim: Animation = null;
    //记录已经跳跃了多少步
    private _stepCount: number = 0;
    //#endregion

    //#region Cocos Functions
    start() {
    }

    update(deltaTime: number) {
        if (this._startJump) {
            this._curJumpTime += deltaTime;
            if (this._curJumpTime > this._jumpTime) {
                //跳跃结束
                this._startJump = false;
                this.node.setPosition(this._targetPos);
                this.onOnceJumpEnd();
            }
            else {
                //跳跃过程中
                this.node.getPosition(this._curPos);
                this._deltaPos.x = this._curJumpSpeed * deltaTime;
                Vec3.add(this._curPos, this._curPos, this._deltaPos);
                this.node.setPosition(this._curPos);
            }
        }
    }
    //#endregion

    //#region Functions
    setInputActive(active: boolean) {
        if (active) input.on(Input.EventType.MOUSE_UP, this.onMouseUp, this);
        else input.off(Input.EventType.MOUSE_UP, this.onMouseUp, this);
    }

    onMouseUp(event: EventMouse) {
        if (event.getButton() == 0) {
            this.jumpByStep(1);
        }
        else if (event.getButton() == 2) {
            this.jumpByStep(2);
        }
    }
    
    onOnceJumpEnd(){
        this.node.emit('JumpEnd',this._stepCount);
    }

    /**
     * 计算移动的必要信息
     * @param step 移动步数
     */
    jumpByStep(step: number) {
        //如果当前在跳跃
        if (this._startJump) return;

        //播放动画，调整跳跃时间
        if (this.BodyAnim) {
            const clipName = step == 1 ? 'oneStep' : 'twoStep';
            const state = this.BodyAnim.getState(clipName);
            this._jumpTime = state.duration;
            this.BodyAnim.play(clipName);
        }

        this._startJump = true;
        this._jumpStep = step;
        this._stepCount += step;
        this._curJumpTime = 0;
        const len = this._jumpStep * BLOCK_SIZE;
        this._curJumpSpeed = len / this._jumpTime;
        this.node.getPosition(this._curPos);
        Vec3.add(this._targetPos, this._curPos, new Vec3(len, 0, 0));

    }

    reset() {
        this._stepCount = 0;
        this.node.getPosition(this._curPos);
        this._targetPos.set(0, 0, 0);
    }
    //#endregion
}


