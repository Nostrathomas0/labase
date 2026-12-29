"""Crop whiteboard photos to 1600x900 using 4 corner markers (ArUco 4x4, ids 0=TL 1=TR 2=BR 3=BL).
Usage: python3 boardcrop.py IN_DIR OUT_DIR   -> writes OUT_DIR/<same name>.png, lists any photo it could not read."""
import cv2,sys,os,numpy as np
D=cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50),cv2.aruco.DetectorParameters())
W,H=1600,900
INNER={0:2,1:3,2:0,3:1}   # use each marker's corner that points into the board
def crop(path):
    img=cv2.imread(path); 
    if img is None: return None,'not an image'
    c,ids,_=D.detectMarkers(cv2.cvtColor(img,cv2.COLOR_BGR2GRAY))
    if ids is None: return None,'no markers'
    got={int(i):cc[0] for i,cc in zip(ids.flatten(),c)}
    if not all(k in got for k in range(4)): return None,f'found {sorted(got)}'
    src=np.float32([got[k][INNER[k]] for k in (0,1,2,3)])
    dst=np.float32([[0,0],[W,0],[W,H],[0,H]])
    return cv2.warpPerspective(img,cv2.getPerspectiveTransform(src,dst),(W,H)),'ok'
if __name__=='__main__':
    i,o=sys.argv[1],sys.argv[2]; os.makedirs(o,exist_ok=True); bad=[]
    for f in sorted(os.listdir(i)):
        out,msg=crop(os.path.join(i,f))
        if out is None: bad.append((f,msg)); continue
        cv2.imwrite(os.path.join(o,os.path.splitext(f)[0]+'.png'),out)
    print('done;', 'problems:' if bad else 'all cropped', *bad, sep='\n  ')
