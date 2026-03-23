print(f'{__name__} running!')
from flask import Flask, render_template, jsonify, request, abort
import time, random
from datetime import datetime
from flask_socketio import SocketIO, emit
import requests
import os
import sys
from pathlib import Path
from backend import lib as lib

messages = {"gid0":[{"timestamp":123,"uid":"user1","content":"message1"},
                    {"timestamp":67,"uid":"user2","content":"message2"}]}


actions = {'gid0': [{'timestamp': 123, 'uid': 'user1', 'type':"","data":{"x":0,'y':0} # data only sometimes exists
					}]}

gids = {"gid0": {"status":"open/closed", "players":["uid1", "uid2"]} }




app = Flask(__name__,
            template_folder="frontend/templates/",
            static_folder="frontend",
            static_url_path="/frontend"
            )

socketio = SocketIO(app)

@app.route('/')
def main():
    return render_template('index.html')

@app.route('/hello',methods=['POST','GET'])
def hello():
    return jsonify({'response':'hello'})

@app.route('/get_gid', methods=['POST','GET'])
def get_gid():
    global messages
    gid = lib.gen_gid(messages)
    messages[gid] = [{"timestamp":time.time(),"uid":"SERVER","content":f"gid >{gid}< initialized"}]
    gids[gid]= {"status":"open/closed", "players":[]}
    actions[gid] = [{'timestamp': 1, 'uid': 'user1', 'type':"","data":{"x":0,'y':0}}]
    print(f"@get_gid():user got gid:>{gid}<")
    ret = {"gid":gid}
    ret = jsonify(ret)
    return ret
           

@app.route('/get_messages',methods=['POST'])
def get_messages():
    global messages 
    
    data = request.get_json()
    toSend = []
    gid = data.get('gid')
    timestamp = data.get("timestamp")
    if not gid or not timestamp or not messages.get(gid):
        print(f"@send_message():user refranced non existant (or)[gid:{gid}, timestamp:{timestamp}]")
        return {"error":"Error sending messages: [gid, timestamp] may not exist"},404
    for i in messages.get(gid):
        print(f"@get_messages():i:>{i}<")
        if i["timestamp"] > timestamp:
            toSend.append(i)
    try:
        timestamp = int(timestamp)
    except ValueError:
        print(f"@get_messages():unable to convert timestamp:>{timestamp}< to int")
        return {"error":"invalud time"},400

    
    ret = toSend
    print(f"@get_messages():toSend:>{toSend}<")
  #  ret = {'date':time.time()}
    ret = jsonify(ret)

    return ret

@app.route('/send_message',methods=['POST'])
def send_message():
    global messages
    data = request.get_json()
    print(f"@send_message() request:>{data}<")
    gid = data.get('gid')
    uid = data.get('uid')
    try:
        messages.get(gid)
    except TypeError:
        print(f"@send_message:Error:incorrect dataType sent for gid:>{gid}<. Likely sent as Json instead of String.")
        return {"error":"@send_message:Error:incorrect dataType sent for gid. Likely Json instead of String."},400
    if not messages.get(gid) or not gid or not uid:
        print(f"@send_message():user refranced non existant gid:>{gid}<")
        return {"error":"sending message:receved invalid (or)[gid, uid]"},404
    content = data.get("content")
    if not content:
        print(f"@send_message():user refranced non existant content:>{content}<")
        return {"error":"processing message: no/invalid content :("},404
    print(f"@send_message():[gid:>{gid}<,uid:>{uid}<,content:>{content}<]")
    messages[gid].append({"timestamp":time.time(),"uid":uid, "content":content})
    print(f"@send_message():messages:>{messages}<")

    ret = {"success":"true"}
    ret = jsonify(ret)
    return ret


@app.route('/get_actions',methods=['POST'])
def get_actions():
    global actions
    data = request.get_json()
    toSend = []
    gid = data.get('gid')
    timestamp = data.get("timestamp")
    if not gid or not timestamp or not actions.get(gid):
        print(f"@get_actions():user refranced non existant (or)[gid:{gid}, timestamp:{timestamp}]")
        return {"error":"Error sending actions: [gid, timestamp] may not exist"},404
    for i in actions.get(gid):
        print(f"@get_actions():i:>{i}<")
        if i["timestamp"] > timestamp:
            toSend.append(i)
    try:
        timestamp = int(timestamp)
    except ValueError:
        print(f"@get_actions():unable to convert timestamp:>{timestamp}< to int")
        return {"error":"invalud time"},400
    print (toSend)
    ret = toSend
    print(f"@get_actions():toSend:>{toSend}<")
  #  ret = {'date':time.time()}
    ret = jsonify(ret)

    return ret

@app.route('/send_actions',methods=['POST'])
def send_actions():
    global actions
    data = request.get_json()
    print(f"@send_actions() request:>{data}<")
    gid = data.get('gid')
    uid = data.get('uid')
    move_data = data.get('data')
    try:
        messages.get(gid)
    except TypeError:
        print(f"@send_actions:Error:incorrect dataType sent for gid:>{gid}<. Likely sent as Json instead of String.")
        return {"error":"@send_actions:Error:incorrect dataType sent for gid. Likely Json instead of String.","success":"false"},400
    if not actions.get(gid) or not gid or not uid:
        print(f"@send_actions():user refranced non existant gid:>{gid}<")
        return {"error":"sending actions:receved invalid (or)[gid, uid]","success":"false"},404
    move_type = data.get("type")
    if not move_type:
        print(f"@send_actions():user refranced non existant type:>{move_type}<")
        return {"error":"processing actions: no/invalid move type:(", "success":"false"},404

    if not data.get("data"):
        print(f'@debug@send_actions():no move data specified, setting it to None')
        move_data = None

    print(f"@send_actions():[gid:>{gid}<,uid:>{uid}<,move type:>{move_type}<]")
    actions[gid].append({"timestamp":time.time(),"uid":uid, "type":move_type,"data":move_data})
    print(f"@send_actions():actions:>{actions}<")

    ret = {"success":"true"}
    ret = jsonify(ret)
    return ret

@app.route('/get_gids')
def get_gids():
    global gids
    return jsonify(gids)

@app.route('/set_gid_status',methods=['POST'])
def set_gid_status():
    global gids
    data = request.get_json()
    gid = data.get('gid')
    status = data.get('status')
    if not gid:
        print(f"@set_gid_status():user failed to refrance gid:>{gid}<")
        return {"error":"set_gid_status:did not receve gid","success":"false"},404
    if not status:
        print(f"@set_gid_status():user failed to send status:>{status}<")
        return {"error":"set_gid_status:did not receve status","success":"false"},404
    if not gids.get(gid):
        print(f"@set_gid_status():user refranced non existant gid:>{gid}<")
        return {"error":"set_gid_status:did not receve valid gid","success":"false"},404
    gids[gid]['status'] = status
    print(f'@set_gid_status():user set gid: {gid} status to {status}')
    # print(f"@debug:gids:>{gids}<")
    return {"success":"true"}

@app.route('/add_player',methods=['POST'])
def add_player():
    global gids
    data = request.get_json()
    gid = data.get('gid')
    uid = data.get('uid')
    if not gid or not uid:
        print(f"@add_player():user failed to provide gid:>{gid}< or uid:>{uid}<")
        return {"error":"add_player:failed to provide gid or uid", "success":"false"},404
    if not gids.get(gid):
        print(f"@add_player():user failed to refrance valid gid")
        return {"error":"add_player:failed to provide valid gid", "success":"false"},404
    
    players = gids[gid]['players']
    if uid in players:
        print(f"@add_player():user sent duplacate players")
        return {'error':'u sent duplacate players :(',"success":"false"},404
    
    gids[gid]['players'].append(uid)
    print(f'@add_player():player >{uid}< has been added to gid>{gid}<')
    # print(f"@debug:@add_player():gids:>{gids}<")
    return {"success":"true"}


@app.route('/remove_player',methods=['POST'])
def remove_player():
    global gids
    data = request.get_json()
    gid = data.get('gid')
    uid = data.get('uid')
    
    if not gid or not uid:
        print(f"@remove_player():user failed to provide gid:>{gid}< or uid:>{uid}<")
        return {"error":"remove_player:failed to provide gid or uid", "success":"false"},404
    if not gids.get(gid):
        print(f"@remove_player():user failed to refrance valid gid")
        return {"error":"remove_player:failed to provide valid gid", "success":"false"},404
    if uid not in gids[gid]['players']:
        print(f"@remove_player():user failed to refrance valid uid")
        return {"error":"remove_player:failed to provide valid uid", "success":"false"},404
    

    gids[gid]['players'].remove(uid)
    print(f'@remove_player():player >{uid}< has been removed from gid>{gid}<')
    # print(f"@debug:@remove_player():gids:>{gids}<")
    return {"success":"true"}


@app.route('/set_players',methods=['POST'])
def set_players():
    global gids
    data = request.get_json()
    gid = data.get('gid')
    players = data.get('players')
    if not gid or not players:
        print(f"@set_players():user failed to provide gid:>{gid}< or players:>{players}<")
        return {"error":"set_players:failed to provide gid or players", "success":"false"},404
    if not gids.get(gid):
        print(f"@set_players():user failed to refrance valid gid")
        return {"error":"set_players:failed to provide valid gid", "success":"false"},404
    if len(players) != len(set(players)):
        print("@set_players():user sent duplacate players")
        return {'error':'u sent duplacate players :(',"success":"false"},404
    
    gids[gid]['players'] = players
    print(f'@remove_player():players in gid:>{gid}< has been set to players>{players}<')
    # print(f"@debug:@remove_player():gids:>{gids}<")
    return {"success":"true"}


if __name__ == '__main__':
    # lib.backup_logs()
    # config = lib.load_json()
    # port = config['port'] # to change port, edit config.json
    # socketio.run(app, host='0.0.0.0',port=port,debug=True, log_output=True)
    try:
        Flask.run(app, host='0.0.0.0',port=5000,debug=True, log_output=True)
    except:
        print(f"WORNING:UNABLE TO RUN APP.")

        Flask.run(app, host='0.0.0.0',port=5000,debug=True)

