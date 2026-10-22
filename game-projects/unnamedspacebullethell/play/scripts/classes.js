class Player extends PIXI.Sprite{
    //define fields
    attackCooldown;
    center;
    powerup;
    powerupShots;

    constructor(){
        super(Assets.get("player1"));

        this.anchor.set(0.5,0.5);
        this.scale.set(0.5)
        this.rotation = Math.PI;
        app.stage.addEventListener("pointermove", (e) => {this.position.x = e.global.x; this.position.y = e.global.y});

        this.center = new Graphics().circle(0,0,5).fill({color: 0xFFFFFF});
        this.addChild(this.center);

        this.attackCooldown = 20;
        this.powerup = 0;
        this.powerupShots = 0;
    }

    //creates an attack
    Attack(){
        let att
        switch (this.powerup){
            case 0:
                att = new PlayerAttack();
                att.position = this.position;
                playerAttacks.push(att);
                gameplayScene.addChild(att);
                this.attackCooldown = 20;
                break;
            case 1:
                att = new PlayerAttack();
                att.position = this.position;
                playerAttacks.push(att);
                gameplayScene.addChild(att);
                this.attackCooldown = 10;
                this.powerupShots -= 1;
                break;
            case 2:
                for(let i = -1; i < 2; i++){
                    att = new PlayerAttack();
                    att.position = this.position;
                    att.position.x += att.width * i;
                    playerAttacks.push(att);
                    gameplayScene.addChild(att);
                }
                this.attackCooldown = 40;
                this.powerupShots -= 1;
                break;
            case 3:
                for(let i = -1; i < 2; i += 2){
                    att = new Missile();
                    att.position = this.position;
                    att.rotation += Math.PI/4 * i;
                    playerAttacks.push(att);
                    gameplayScene.addChild(att);
                }
                this.attackCooldown = 60;
                this.powerupShots -= 1;
                break;
            case 4:
                if(playerAttacks.find((att) => {if(att instanceof Laser){return true;} else{return false;}}) == undefined){
                    att = new Laser();
                    att.position = this.position;
                    playerAttacks.push(att);
                    gameplayScene.addChild(att);
                }
                this.attackCooldown = 60;
                this.powerupShots -= 1;
                break;
        }
        if (this.powerupShots <= 0){
            this.powerup = 0;
        }
        PIXI.sound.play("shoot",{volume:0.5});
    }

    //called every frame
    Update(t){
        //handle attack logic
        this.attackCooldown -= t.deltaTime;
        if(this.attackCooldown <= 0){
            this.Attack();
        }
    }

    ApplyPowerup(newPowerup){
        this.powerup = newPowerup.type;
        switch (this.powerup){
            case 1:
                this.powerupShots = 50;
                break;
            case 2:
                this.powerupShots = 15;
                break;
            case 3:
                this.powerupShots = 10;
                break;
            case 4:
                this.powerupShots = 10;
                break;
        }
    }
}

class PlayerAttack extends PIXI.Sprite{
    damage;

    constructor(){
        super(Assets.get("player-attack"));

        this.anchor.set(0.5,0.5);
        this.damage = 1;
    }

    Move(){
        this.position.y -= 5;
    }

    //called every frame
    Update(t){
        this.Move();
    }
}

class Enemy extends PIXI.Sprite{
    attackCooldown;
    health;
    value;
    targetPoint;
    damadgedTimer;

    constructor(){
        super(Assets.get("enemy"));

        this.anchor.set(0.5,0.5);
        this.scale.set(0.5)
        this.x = Math.random() * app.screen.width;
        this.y = 0;

        this.attackCooldown = 50;
        this.health = 4 + endlessScalingFactor;
        this.targetPoint = {x:this.x, y:this.y + 50};
        this.value = 100 * endlessScalingFactor;
    }

    Attack(){
        let rotToPlayer = Math.atan2(player.position.y - this.position.y, player.position.x - this.position.x) + (Math.PI/2);
        for(let i  = -1; i < 2; i++){
            let att = new EnemyAttack();
            att.position = this.position;
            att.rotation = rotToPlayer + (Math.PI / 12 * i);
            enemyAttacks.push(att);
            gameplayScene.addChild(att);
        }
        
        this.attackCooldown = 100 + (Math.random()*20);
        if(Math.random()*100 <= 50){
            this.targetPoint.x = Math.random() * app.screen.width;
            this.targetPoint.y = Math.random() * app.screen.height/2;
        }
    }

    Update(t){
        //move to new target point if needed
        if(this.position.x != this.targetPoint.x || this.position.y != this.targetPoint.y){
            let direction = Math.atan2(this.targetPoint.y - this.position.y, this.targetPoint.x - this.position.x);
            let distance = {x:Math.abs(this.targetPoint.x - this.position.x), y:Math.abs(this.targetPoint.y - this.position.y)}
            let speed = 3;
            let movement = {x:Math.cos(direction)*speed, y:Math.sin(direction)*speed};
            if(distance.x <= movement.x || -distance.x >= movement.x){
                this.position.x = this.targetPoint.x;
            }
            else{
                this.position.x += movement.x;
            }
            if(distance.y <= movement.y || -distance.y >= movement.y){
                this.position.y = this.targetPoint.y;
            }
            else{
                this.position.y += movement.y;
            }
        }

        //attack if needed
        this.attackCooldown -= t.deltaTime;
        if(this.attackCooldown <= 0){
            this.Attack();
        }

        //change color if recently damaged
        if(this.damadgedTimer > 0){
            this.tint = 0xFF0000;
            this.damadgedTimer -= t.deltaTime;
        }
        else{
            this.tint = 0xFFFFFF;
        }
    }

    TakeDamage(d){
        this.health -= d;
        this.damadgedTimer = 10;
    }
    
}


class EnemyAttack extends PIXI.Sprite{
    constructor(){
        super(Assets.get("enemy-attack"));
        this.height = this.width;

        this.anchor.set(0.5,0.5);
    }

    Move(){
        this.position.x += Math.sin(this.rotation) * 5;
        this.position.y -= Math.cos(this.rotation) * 5;
    }

    //called every frame
    Update(t){
        this.Move();
    }
}

class Boss extends PIXI.Sprite{
    attackCooldown;
    health;
    value;
    targetPoint;

    constructor(){
        super(Assets.get("boss"));

        this.anchor.set(0.5,0.5);
        this.scale.set(0.5);
        this.x = app.screen.width/2;
        this.y = -this.height/2;
        
        this.attackCooldown = 50;
        this.health = 50 + (10*endlessScalingFactor);
        this.targetPoint = {x:this.x, y:this.y + this.height};
        this.value = 1000 *endlessScalingFactor;
    }

    Attack(){
        
        for(let i  = 0; i < 24; i++){
            let att = new EnemyAttack();
            att.position = this.position;
            att.rotation =  Math.PI / 12 * i;
            enemyAttacks.push(att);
            gameplayScene.addChild(att);
        }
        
        this.attackCooldown = 100 + (Math.random() * 20);
    }

    Update(t){
        //move to new target point if needed
        if(this.position.x != this.targetPoint.x || this.position.y != this.targetPoint.y){
            let direction = Math.atan2(this.targetPoint.y - this.position.y, this.targetPoint.x - this.position.x);
            let distance = {x:Math.abs(this.targetPoint.x - this.position.x), y:Math.abs(this.targetPoint.y - this.position.y)}
            let speed = 3;
            let movement = {x:Math.cos(direction)*speed, y:Math.sin(direction)*speed};
            
            if(distance.x <= movement.x || -distance.x >= movement.x){
                this.position.x = this.targetPoint.x;
            }
            else{
                this.position.x += movement.x;
            }
            if(distance.y <= movement.y || -distance.y >= movement.y){
                this.position.y = this.targetPoint.y;
            }
            else{
                this.position.y += movement.y;
            }

        }

        //attack if needed
        this.attackCooldown -= t.deltaTime;
        if(this.attackCooldown <= 0){
            this.Attack();
        }

        //change color if recently damaged
        if(this.damadgedTimer > 0){
            this.tint = 0xFF0000;
            this.damadgedTimer -= t.deltaTime;
        }
        else{
            this.tint = 0xFFFFFF;
        }
    }

    TakeDamage(d){
        this.health -= d;
        this.damadgedTimer = 10;
    }
}

class PowerUp extends PIXI.Sprite{
    type;

    constructor(type){
        switch(type){
            case 1:
                super(Assets.get("blue-powerup"));
                this.type = 1;
                break;
            case 2:
                super(Assets.get("green-powerup"));
                this.type = 2;
                
                break;
            case 3:
                super(Assets.get("red-powerup"));
                this.type = 3;
                break;
            case 4:
                super(Assets.get("yellow-powerup"));
                this.type = 4;
                break;
            default:
                console.error("only powerups 1-4 are available");
                break;
        }
        gameplayScene.addChild(this);
    }

    Update(){
        this.position.y += 2;
    }
}

class Missile extends PIXI.Sprite{
    damage;
    timeTillLock;
    target;

    constructor(){
        super(Assets.get("missile"));

        this.anchor.set(0.5);
        this.scale.set(0.5)
        this.damage = 2;
        this.timeTillLock = 15;
        this.target = null;
    }

    Move(){
        this.position.x += Math.sin(this.rotation) * 5;
        this.position.y -= Math.cos(this.rotation) * 5;
    }

    //called every frame
    Update(t){
        if(this.timeTillLock > 0){
            this.timeTillLock -= t.deltaTime;
        }
        else if (this.target == null){
            if(boss != null){
                this.target = boss;
            }
            else if(enemies.length > 0){
                this.target = enemies[0];
            }
        }
        else if(this.target.health <= 0){
            this.target = null;
        }
        else if(this.target != null){
            let targetRotation = Math.atan2(this.target.position.y - this.position.y, this.target.position.x - this.position.x) + Math.PI/2;
            
            if(targetRotation < this.rotation){
                this.rotation -= Math.min(Math.abs(targetRotation - this.rotation), Math.PI/60);
            }
            else{
                this.rotation += Math.min(Math.abs(targetRotation - this.rotation), Math.PI/60);
            }
            
        }

        this.Move();
    }
}

class Laser extends PIXI.Sprite{
    damage;

    constructor(){
        super(Assets.get("laser"));

        this.anchor.set(0.5,1);
        this.scale.set(1,15);   

        this.damage = 4/60;
    }

    Update(t){
        if(player.powerup == 4){
            this.position = player.position;
        }
        else{
            this.position.y = -10000;
        }
    }
}