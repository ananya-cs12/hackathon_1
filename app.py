from flask import Flask, render_template, Response, jsonify
import cv2
from ultralytics import YOLO

app = Flask(__name__)

# load ppe model
model = YOLO("model/best.pt")
names = model.names

camera = None        # OpenCV camera object
streaming = False    # Stream status

camera_cam1 = None
streaming_cam1 = False


@app.route("/start_cam1")
def start_cam1():
    global camera_cam1, streaming_cam1
    if not streaming_cam1:
        camera_cam1 = cv2.VideoCapture("static/test.mp4")   # <-- YOUR VIDEO
        streaming_cam1 = True
    return jsonify({"status": "cam1 started"})


@app.route("/stop_cam1")
def stop_cam1():
    global camera_cam1, streaming_cam1
    streaming_cam1 = False
    if camera_cam1:
        camera_cam1.release()
        camera_cam1 = None
    return jsonify({"status": "cam1 stopped"})



# ------------------ HOME PAGE ------------------
@app.route("/")
def index():
    return render_template("index.html")


# ------------------ VIDEO PAGE ------------------
@app.route("/video")
def index2():
    return render_template("index2.html")   # dashboard with camera 4


# ------------------ START STREAM ------------------
@app.route("/start_stream")
def start_stream():
    global camera, streaming
    if not streaming:
        camera = cv2.VideoCapture(0)  # Open webcam
        streaming = True
    return jsonify({"status": "stream started"})


# ------------------ STOP STREAM ------------------
@app.route("/stop_stream")
def stop_stream():
    global camera, streaming
    streaming = False
    if camera:
        camera.release()
        camera = None
    return jsonify({"status": "stream stopped"})


# ------------------ VIDEO STREAM ROUTE ------------------
def generate_frames():
    global camera, streaming
    while streaming:
        if camera is None:
            break
        
        success, frame = camera.read()
        if not success:
            break
        
        ret, buffer = cv2.imencode('.jpg', frame)
        frame = buffer.tobytes()

        yield (b"--frame\r\n"
               b"Content-Type: image/jpeg\r\n\r\n" + frame + b"\r\n")

def generate_cam1_frames():
    global camera_cam1, streaming_cam1
    while streaming_cam1:
        if camera_cam1 is None:
            break

        success, frame = camera_cam1.read()
        if not success:
            break  # video ended
        frame = cv2.resize(frame, (640, 360))
        
        # run yolo model
        result = model(frame)
        frame = result[0].plot()

        ret, buffer = cv2.imencode(".jpg", frame)
        frame = buffer.tobytes()

        yield (b"--frame\r\n"
               b"Content-Type: image/jpeg\r\n\r\n" + frame + b"\r\n")


@app.route("/video_feed")
def video_feed():
    return Response(generate_frames(),
                    mimetype="multipart/x-mixed-replace; boundary=frame")

@app.route("/cam1_feed")
def cam1_feed():
    return Response(generate_cam1_frames(),
        mimetype="multipart/x-mixed-replace; boundary=frame")



# ------------------ RUN APP ------------------
if __name__ == "__main__":
    app.run(debug=True)
