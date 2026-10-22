"use strict";

const { Application, Assets, Sprite, Container, Text, Graphics} = PIXI;

const app = new Application();
let mainMenuScene = new Container();
let gameplayScene = new Container();
let winScene = new Container();
let loseScene = new Container();

let player;
let playerAttacks = [];

let enemySpawnInterval = 5 * 60;
let enemySpawnTimer = 0;
let enemies = [];
let enemyAttacks = [];

let bossSpawnInterval = 60 * 60;
let bossSpawnTimer = bossSpawnInterval;
let boss = null;

let lives;
let livesSprites = [];

let score = 0;
let scoreLable;

let titleLable;
let playLable;

let loseLable;
let loseScoreLable;
let loseMainMenuLable;

let winLable;
let winScoreLable;
let winMainMenuLable;
let winEndlessModeLable;

let inEndlessMode = false;
let endlessScalingFactor = 1;

let powerups = [];

async function Main(){
    //start PIXI and add it to the html
    await app.init({
        resizeTo: document.querySelector("#container"),
        backgroundColor: 0x000000
    });
    document.querySelector("#container").appendChild(app.canvas);

    //load textures
    await Assets.load({
        alias: "player1",
        src: "images/player-sprites/player-ship-1.png"
    });
    await Assets.load({
        alias: "player-attack",
        src: "images/attacks/player-attack1.png"
    });
    await Assets.load({
        alias: "enemy",
        src: "images/enemy-sprites/enemy1.png"
    });
    await Assets.load({
        alias: "enemy-attack",
        src: "images/attacks/enemy-attack1.png"
    });
    await Assets.load({
        alias: "boss",
        src: "images/enemy-sprites/boss.png"
    });
    await Assets.load({
        alias:"blue-powerup",
        src: "images/powerups/powerup-blue.png"
    })
    await Assets.load({
        alias:"green-powerup",
        src: "images/powerups/powerup-green.png"
    })
    await Assets.load({
        alias:"red-powerup",
        src: "images/powerups/powerup-red.png"
    })
    await Assets.load({
        alias:"yellow-powerup",
        src: "images/powerups/powerup-yellow.png"
    })
    await Assets.load({
        alias: "missile",
        src: "images/attacks/player-attack2.png"
    })
    await Assets.load({
        alias:"laser",
        src: "images/attacks/player-attack3.png"
    })

    //load fonts
    await Assets.load({
        src: 'fonts/kenvector_future.ttf',
        data: {
            family: "kenvector-future"
        }
    });
    await Assets.load({
        src: 'fonts/kenvector_future_thin.ttf',
        data: {
            family: "kenvector-future-thin"
        }
    });

    //load sounds
    PIXI.sound.add("shoot","sounds/sfx_laser2.ogg");
    PIXI.sound.add("powerup", "sounds/sfx_powerUp.ogg");
    PIXI.sound.add("damage", "sounds/sfx_damage.ogg");
    PIXI.sound.add("button", "sounds/sfx_button.ogg");

    //set up interactivity
    app.stage.eventMode = "dynamic";
    app.stage.hitArea = app.screen;

    //set up scenes
    //gameplay
    scoreLable = new Text({
        text: `SCORE: ${score}`,
        style: {
            fontFamily: 'kenvector-future',
            fontSize: 20,
            fill: "white"
        },
        position: {x:0,y:0}
    });
    gameplayScene.addChild(scoreLable);

    //main menu
    titleLable = new Text({
        text: "Unnamed Space\nBullet Hell",
        style: {
            fontFamily: 'kenvector-future',
            fontSize: 25,
            fill: "white",
            align: "center"
        },
        position: {x:app.screen.width/2, y: 100}
    });
    titleLable.anchor.set(0.5);
    mainMenuScene.addChild(titleLable);
    playLable = new Text({
        text: "PLAY",
        style:{
            fontFamily: "kenvector-future",
            fontSize: 50,
            fill: "white"
        },
        position: {x:app.screen.width/2, y: app.screen.height - 200}
    });
    playLable.anchor.set(0.5);
    playLable.eventMode = 'static';
    playLable.onpointertap = (e) => {SwitchScene(2); PIXI.sound.play("button");};
    mainMenuScene.addChild(playLable);

    //win
    winLable = new Text({
        text: "You Win!",
        style: {
            fontFamily: "kenvector-future",
            fontSize: 40,
            fill: "white"
        },
        position: {x: app.screen.width/2}, y: 100
    })
    winLable.anchor.set(0.5);
    winScene.addChild(winLable);
    winScoreLable = new Text({
        text: "Score: 0",
        style:{
            fontFamily: "kenvector-future",
            fontsize: 30,
            fill: "white"
        },
        position: {x: app.screen.width/2,y:app.screen.height/2 - 100}
    })
    winScoreLable.anchor.set(0.5);
    winScene.addChild(winScoreLable);
    winMainMenuLable = new Text({
        text: "Main Menu",
        style: {
            fontFamily: "kenvector-future",
            fontsize: 40,
            fill: "white"
        },
        position: {x:app.screen.width/2, y:app.screen.height - 100}
    })
    winMainMenuLable.anchor.set(0.5);
    winMainMenuLable.eventMode = 'static';
    winMainMenuLable.onpointertap = (e) => {SwitchScene(1); PIXI.sound.play("button");};
    winScene.addChild(winMainMenuLable);
    winEndlessModeLable = new Text({
        text: "Endless Mode",
        style: {
            fontFamily: "kenvector-future",
            fontsize: 40,
            fill: "white"
        },
        position: {x:app.screen.width/2, y:app.screen.height - 200}
    })
    winEndlessModeLable.anchor.set(0.5);
    winEndlessModeLable.eventMode = 'static';
    winEndlessModeLable.onpointertap = (e) => {inEndlessMode = true; SwitchScene(2); PIXI.sound.play("button");};
    winScene.addChild(winEndlessModeLable);

    //lose
    loseLable = new Text({
        text: "You Lose!",
        style: {
            fontFamily: "kenvector-future",
            fontSize: 40,
            fill: "white"
        },
        position: {x: app.screen.width/2}, y: 100
    })
    loseLable.anchor.set(0.5);
    loseScene.addChild(loseLable);
    loseScoreLable = new Text({
        text: "Score: 0",
        style:{
            fontFamily: "kenvector-future",
            fontsize: 30,
            fill: "white"
        },
        position: {x: app.screen.width/2,y:app.screen.height/2 - 100}
    })
    loseScoreLable.anchor.set(0.5);
    loseScene.addChild(loseScoreLable);
    loseMainMenuLable = new Text({
        text: "Main Menu",
        style: {
            fontFamily: "kenvector-future",
            fontsize: 40,
            fill: "white"
        },
        position: {x:app.screen.width/2, y:app.screen.height - 100}
    })
    loseMainMenuLable.anchor.set(0.5);
    loseMainMenuLable.eventMode = 'static';
    loseMainMenuLable.onpointertap = (e) => {SwitchScene(1); PIXI.sound.play("button");};
    loseScene.addChild(loseMainMenuLable);

    //add scenes to stage
    app.stage.addChild(mainMenuScene);
    app.stage.addChild(gameplayScene);
    app.stage.addChild(winScene);
    app.stage.addChild(loseScene);

    //link update function
    app.ticker.add(Update);

    SwitchScene(1);
}	

function Update(t){

    if(gameplayScene.visible){
        //call player update functions
        player.Update(t);
        for(let att of playerAttacks){
            att.Update(t);
        }
        playerAttacks = playerAttacks.filter((att) => {if(att.position.y > app.screen.height + 100 || att.position.y < -100){gameplayScene.removeChild(att); return false;}else{return true;}});

        //call enemy update functions and spawn enemies
        enemySpawnTimer -= t.deltaTime;
        if(enemySpawnTimer <= 0){
            enemySpawnTimer = enemySpawnInterval;
            let enemy = new Enemy();
            gameplayScene.addChild(enemy);
            enemies.push(enemy);
        }
        for(let enemy of enemies){
            enemy.Update(t);
        }
        enemies = enemies.filter((enemy) => {if(enemy.health <= 0){gameplayScene.removeChild(enemy); score += enemy.value; UpdateScore(); if(Math.random() * 100 < 30){let powerup = new PowerUp(Math.floor((Math.random() * 4) + 1)); powerup.position = enemy.position; powerups.push(powerup)} return false;}else{return true;}})
        for(let att of enemyAttacks){
            att.Update(t);
        }
        enemyAttacks = enemyAttacks.filter((att) => {if(att.position.y > app.screen.height + 100 || att.position.y < -100){gameplayScene.removeChild(att); return false;}else{return true;}});

        //call boss update functions and spawn boss
        if(boss == null){
            bossSpawnTimer -= t.deltaTime;
        }
        if(bossSpawnTimer <= 0 && boss == null){
            boss = new Boss();
            gameplayScene.addChild(boss);
            bossSpawnTimer = bossSpawnInterval;
        }
        if(boss != null){
            if(boss.health > 0){
                boss.Update(t);
            }  
            else if(inEndlessMode){
                score += boss.value;
                UpdateScore();
                gameplayScene.removeChild(boss);
                boss = null;
                endlessScalingFactor += 1
            }
            else{
                score += boss.value;
                UpdateScore();
                gameplayScene.removeChild(boss);
                boss == null;
                for(let att of enemyAttacks){
                    att.position.y = 100000;
                }
                endlessScalingFactor += 1
                SwitchScene(3);
            }
        }

        //call powerup update functions
        for(let powerup of powerups){
            powerup.Update(t);
        }
        powerups = powerups.filter((powerup) => {if(powerup.position.y > app.screen.height + 100){gameplayScene.removeChild(powerup); return false;}else{return true;}})

        //check for player collision with powerup
        for(let powerup of powerups){
            if(AABBColision(player, powerup)){
                PIXI.sound.play("powerup");
                player.ApplyPowerup(powerup);
                powerup.position.y = 100000;
            }
        }

        //check for player colision with enemy attacks
        for(let att of enemyAttacks){
            if(AABBColision(player.center, att)){
                if(lives <= 0){
                    SwitchScene(4);
                }
                else{
                    lives -= 1;
                    att.position.y = 10000;
                    gameplayScene.removeChild(livesSprites.pop());
                    PIXI.sound.play("damage");
                }
            }
        }

        //check for enemy colision with player attacks
        for(let enemy of enemies){
            for(let att of playerAttacks){
                if(AABBColision(enemy,att)){
                    enemy.TakeDamage(att.damage);
                    if(!(att instanceof Laser)){
                        att.position.y = -100000;
                    }
                }
            }
        }

        //check for boss colision with player attacks
        if(boss != null){
            for(let att of playerAttacks){
                if(AABBColision(boss, att)){
                    boss.TakeDamage(att.damage);
                    if(!(att instanceof Laser)){
                        att.position.y = -100000;
                    }
                }
            }
        }
    }
}

function SwitchScene(num){
    mainMenuScene.visible = false;
    gameplayScene.visible = false;
    winScene.visible = false;
    loseScene.visible = false;

    switch(num){
        case 1:
            ClearGameplayVariables();
            mainMenuScene.visible = true;
            break;
        case 2:
            if(!inEndlessMode){
                ClearGameplayVariables();

                //reset score
                score = 0;
                UpdateScore();

                //add lives
                lives = 3;
                for(let i = 0; i < lives; i++){
                    let sprite = new Sprite(Assets.get("player1"))
                    livesSprites.push(sprite);
                    sprite.width = 20;
                    sprite.height = 20;
                    sprite.anchor.set(1,0);
                    sprite.x = app.screen.width - (i*20);
                    sprite.y = 0;
                    gameplayScene.addChild(sprite);
                }

                //create a player
                player = new Player();
                gameplayScene.addChild(player);

                endlessScalingFactor = 1;
            }

            gameplayScene.visible = true;
            
            break;
        case 3:
            winScene.visible = true;
            break;
        case 4:
            ClearGameplayVariables();
            inEndlessMode = false;
            loseScene.visible = true;
            break;
    }
}

function AABBColision(a, b){
    let ab = a.getBounds();
	let bb = b.getBounds();
	return ab.x + ab.width > bb.x && ab.x < bb.x + bb.width && ab.y + ab.height > bb.y && ab.y < bb.y + bb.height;
}

function ClearGameplayVariables(){
    for(let i = 0; i < playerAttacks.length; i++){
        gameplayScene.removeChild(playerAttacks.pop());
    }
    for(let i = 0; i < enemies.length; i++){
        gameplayScene.removeChild(enemies.pop());
    }
    for(let i = 0; i < enemyAttacks.length; i++){
        gameplayScene.removeChild(enemyAttacks.pop());
    }
    for(let i = 0; i < powerups.length; i++){
        gameplayScene.removeChild(powerups.pop());
    }
    gameplayScene.removeChild(boss);
    boss = null;
    
    enemySpawnTimer = enemySpawnInterval;
    bossSpawnTimer = bossSpawnInterval;
}

function UpdateScore(){
    scoreLable.text = `SCORE: ${score}`;
    winScoreLable.text = `SCORE: ${score}`;
    loseScoreLable.text = `SCORE: ${score}`;
}

function ClearEnemyAttacks(){
    for(let i = 0; i < enemyAttacks.length; i++){
        gameplayScene.removeChild(enemyAttacks.pop());
    }
}

Main();